CREATE OR REPLACE FUNCTION public.can_write_student_data() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT public.is_staff(auth.uid()) OR EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND is_suspended=false)
$$;
REVOKE ALL ON FUNCTION public.can_write_student_data() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.can_write_student_data() TO authenticated;
DO $$
DECLARE t text;
BEGIN
 FOREACH t IN ARRAY ARRAY['ai_conversations','ai_messages','ai_usage_logs','announcement_reads','bookmarks','chapter_progress','mistakes','practice_answers','question_reports','revision_items','study_tasks','subscriptions','support_tickets','content_reports','profiles'] LOOP
 EXECUTE format('CREATE POLICY deletion_blocks_insert ON public.%I AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK (public.can_write_student_data())',t);
 EXECUTE format('CREATE POLICY deletion_blocks_update ON public.%I AS RESTRICTIVE FOR UPDATE TO authenticated USING (public.can_write_student_data()) WITH CHECK (public.can_write_student_data())',t);
 END LOOP;
END $$;