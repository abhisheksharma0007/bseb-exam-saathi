ALTER TABLE public.profiles ADD COLUMN board_code text NOT NULL DEFAULT 'BSEB' REFERENCES public.education_boards(code);
ALTER TABLE public.subjects ADD COLUMN board_code text NOT NULL DEFAULT 'BSEB' REFERENCES public.education_boards(code);
ALTER TABLE public.tests ADD COLUMN board_code text NOT NULL DEFAULT 'BSEB' REFERENCES public.education_boards(code);
CREATE INDEX subjects_board_class_stream_idx ON public.subjects(board_code,class_level,stream);
CREATE INDEX tests_board_class_status_idx ON public.tests(board_code,class_level,status);
CREATE OR REPLACE FUNCTION public.set_initial_student_board() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE chosen text;
BEGIN
 SELECT raw_user_meta_data->>'board_code' INTO chosen FROM auth.users WHERE id=NEW.id;
 IF chosen IS NOT NULL AND EXISTS (SELECT 1 FROM public.education_boards WHERE code=chosen AND is_active) THEN NEW.board_code:=chosen; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER initial_student_board BEFORE INSERT ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_initial_student_board();
CREATE OR REPLACE FUNCTION public.validate_test_board() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF NEW.subject_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.subjects s WHERE s.id=NEW.subject_id AND s.board_code=NEW.board_code AND s.class_level=NEW.class_level AND (s.stream IS NULL OR s.stream=NEW.stream)) THEN RAISE EXCEPTION 'Test subject must match its board, class and stream'; END IF;
 IF EXISTS (SELECT 1 FROM public.test_questions tq JOIN public.questions q ON q.id=tq.question_id JOIN public.subjects s ON s.id=q.subject_id WHERE tq.test_id=NEW.id AND (s.board_code<>NEW.board_code OR s.class_level<>NEW.class_level OR (s.stream IS NOT NULL AND s.stream IS DISTINCT FROM NEW.stream))) THEN RAISE EXCEPTION 'Remove incompatible questions before changing test board or class'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER test_board_guard BEFORE INSERT OR UPDATE ON public.tests FOR EACH ROW EXECUTE FUNCTION public.validate_test_board();
CREATE OR REPLACE FUNCTION public.validate_test_question_board() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF NOT EXISTS (SELECT 1 FROM public.tests t JOIN public.questions q ON q.id=NEW.question_id JOIN public.subjects s ON s.id=q.subject_id WHERE t.id=NEW.test_id AND t.board_code=s.board_code AND t.class_level=s.class_level AND (s.stream IS NULL OR s.stream=t.stream)) THEN RAISE EXCEPTION 'Question board, class and stream must match the test'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER test_question_board_guard BEFORE INSERT OR UPDATE ON public.test_questions FOR EACH ROW EXECUTE FUNCTION public.validate_test_question_board();
CREATE OR REPLACE FUNCTION public.start_test(_test_id uuid) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE t record; p record; n int; aid uuid;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
 SELECT * INTO p FROM public.profiles WHERE id=auth.uid();
 SELECT * INTO t FROM public.tests WHERE id=_test_id AND status='published';
 IF NOT FOUND THEN RAISE EXCEPTION 'test not found'; END IF;
 IF t.board_code IS DISTINCT FROM p.board_code OR t.class_level IS DISTINCT FROM p.class_level OR (t.stream IS NOT NULL AND t.stream IS DISTINCT FROM p.stream) THEN RAISE EXCEPTION 'Select a test for your board, class and stream'; END IF;
 SELECT count(*) INTO n FROM public.test_attempts WHERE test_id=_test_id AND user_id=auth.uid() AND submitted_at IS NOT NULL;
 IF n>=t.max_attempts THEN RAISE EXCEPTION 'attempt limit reached'; END IF;
 INSERT INTO public.test_attempts(test_id,user_id) VALUES(_test_id,auth.uid()) RETURNING id INTO aid;
 RETURN aid;
END $$;