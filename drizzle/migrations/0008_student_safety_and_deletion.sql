CREATE TABLE public.content_reports (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL,
 content_type text NOT NULL CHECK (content_type IN ('ai','note')),
 content_id uuid,
 excerpt text NOT NULL DEFAULT '' CHECK (length(excerpt) <= 12000),
 reason text NOT NULL CHECK (length(reason) BETWEEN 3 AND 2000),
 status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','resolved','rejected')),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT,INSERT ON public.content_reports TO authenticated;
GRANT UPDATE(status) ON public.content_reports TO authenticated;
GRANT ALL ON public.content_reports TO service_role;
ALTER TABLE public.content_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY report_read ON public.content_reports FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_staff(auth.uid()));
CREATE POLICY report_insert ON public.content_reports FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND status = 'open' AND ((content_type = 'ai' AND (content_id IS NULL OR EXISTS(SELECT 1 FROM public.ai_messages m WHERE m.id = content_id AND m.user_id = auth.uid() AND m.role = 'assistant'))) OR (content_type = 'note' AND EXISTS(SELECT 1 FROM public.notes n WHERE n.id = content_id AND n.status = 'published' AND (n.publish_at IS NULL OR n.publish_at <= now())))));
CREATE POLICY report_staff_update ON public.content_reports FOR UPDATE TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE INDEX content_reports_open ON public.content_reports(status,created_at DESC);
CREATE TABLE public.account_deletion_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL UNIQUE,
 status text NOT NULL DEFAULT 'requested' CHECK(status IN ('requested','processing','failed')),
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.account_deletion_requests TO authenticated;
GRANT ALL ON public.account_deletion_requests TO service_role;
ALTER TABLE public.account_deletion_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY deletion_read ON public.account_deletion_requests FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(),'super_admin') OR public.has_role(auth.uid(),'support_admin'));
CREATE OR REPLACE FUNCTION public.request_account_deletion() RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); rid uuid;
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
 IF public.is_staff(uid) THEN RAISE EXCEPTION 'Staff accounts require administrator handover'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=uid) THEN RAISE EXCEPTION 'Profile not found'; END IF;
 INSERT INTO public.account_deletion_requests(user_id) VALUES(uid) ON CONFLICT(user_id) DO UPDATE SET updated_at=account_deletion_requests.updated_at RETURNING id INTO rid;
 UPDATE public.profiles SET deletion_requested_at=COALESCE(deletion_requested_at,now()) WHERE id=uid;
 RETURN rid;
END $$;
REVOKE ALL ON FUNCTION public.request_account_deletion() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.request_account_deletion() TO authenticated;
CREATE OR REPLACE FUNCTION public.deletion_owned_files(_user_id uuid) RETURNS TABLE(bucket_id text,name text) LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
 SELECT o.bucket_id,o.name FROM storage.objects o WHERE o.owner_id = _user_id::text AND EXISTS(SELECT 1 FROM public.account_deletion_requests r WHERE r.user_id=_user_id AND r.status='processing')
$$;
REVOKE ALL ON FUNCTION public.deletion_owned_files(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.deletion_owned_files(uuid) TO service_role;
CREATE OR REPLACE FUNCTION public.purge_student_data(_user_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF public.is_staff(_user_id) THEN RAISE EXCEPTION 'Cannot purge staff data'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.account_deletion_requests WHERE user_id=_user_id AND status='processing') THEN RAISE EXCEPTION 'Deletion request required'; END IF;
 IF EXISTS(SELECT 1 FROM storage.objects WHERE owner_id=_user_id::text) THEN RAISE EXCEPTION 'Remove owned files using storage API first'; END IF;
 DELETE FROM public.test_answers WHERE attempt_id IN (SELECT id FROM public.test_attempts WHERE user_id=_user_id);
 DELETE FROM public.test_attempts WHERE user_id=_user_id;
 DELETE FROM public.ai_messages WHERE user_id=_user_id OR conversation_id IN (SELECT id FROM public.ai_conversations WHERE user_id=_user_id);
 DELETE FROM public.ai_conversations WHERE user_id=_user_id;
 DELETE FROM public.ai_usage_logs WHERE user_id=_user_id;
 DELETE FROM public.announcement_reads WHERE user_id=_user_id;
 DELETE FROM public.bookmarks WHERE user_id=_user_id;
 DELETE FROM public.chapter_progress WHERE user_id=_user_id;
 DELETE FROM public.mistakes WHERE user_id=_user_id;
 DELETE FROM public.practice_answers WHERE user_id=_user_id;
 DELETE FROM public.question_reports WHERE user_id=_user_id;
 DELETE FROM public.content_reports WHERE user_id=_user_id;
 DELETE FROM public.revision_items WHERE user_id=_user_id;
 DELETE FROM public.study_tasks WHERE user_id=_user_id;
 DELETE FROM public.subscriptions WHERE user_id=_user_id;
 DELETE FROM public.support_tickets WHERE user_id=_user_id;
END $$;
REVOKE ALL ON FUNCTION public.purge_student_data(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.purge_student_data(uuid) TO service_role;