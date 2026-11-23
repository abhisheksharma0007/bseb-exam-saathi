CREATE OR REPLACE FUNCTION public.guard_deleted_student_write() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NEW.user_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=NEW.user_id AND is_suspended=false) THEN
  RAISE EXCEPTION 'Student account is unavailable';
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.guard_deleted_student_write() FROM PUBLIC,anon,authenticated;
DO $$
DECLARE t text;
BEGIN
 FOREACH t IN ARRAY ARRAY['ai_conversations','ai_messages','ai_usage_logs','announcement_reads','bookmarks','chapter_progress','mistakes','practice_answers','question_reports','revision_items','study_tasks','subscriptions','support_tickets','content_reports'] LOOP
 EXECUTE format('CREATE TRIGGER guard_deleted_student_write BEFORE INSERT OR UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.guard_deleted_student_write()',t);
 END LOOP;
END $$;