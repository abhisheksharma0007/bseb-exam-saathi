CREATE TABLE public.academic_resources (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 board_code text NOT NULL REFERENCES public.education_boards(code),
 class_level integer NOT NULL CHECK(class_level IN (10,12)),
 subject_name text,
 title text NOT NULL,
 kind text NOT NULL CHECK(kind IN ('syllabus','sample','marking','past_papers','textbook','video','notes')),
 session_label text,
 medium text NOT NULL DEFAULT 'publisher' CHECK(medium IN ('hindi','english','publisher')),
 url text NOT NULL CHECK(url ~ '^https://'),
 source_url text NOT NULL CHECK(source_url ~ '^https://'),
 publisher text NOT NULL,
 is_official boolean NOT NULL DEFAULT false,
 verified_on date,
 status public.content_status NOT NULL DEFAULT 'draft',
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(board_code,class_level,url)
);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.academic_resources TO authenticated;
GRANT ALL ON public.academic_resources TO service_role;
ALTER TABLE public.academic_resources ENABLE ROW LEVEL SECURITY;
CREATE POLICY "published resources or content staff" ON public.academic_resources FOR SELECT TO authenticated USING(status='published' OR public.is_content_staff(auth.uid()));
CREATE POLICY "content staff create resources" ON public.academic_resources FOR INSERT TO authenticated WITH CHECK(public.is_content_staff(auth.uid()));
CREATE POLICY "content staff edit resources" ON public.academic_resources FOR UPDATE TO authenticated USING(public.is_content_staff(auth.uid())) WITH CHECK(public.is_content_staff(auth.uid()));
CREATE POLICY "content staff remove resources" ON public.academic_resources FOR DELETE TO authenticated USING(public.is_content_staff(auth.uid()));
CREATE INDEX academic_resources_scope_idx ON public.academic_resources(board_code,class_level,status,subject_name);
CREATE TRIGGER academic_resources_updated_at BEFORE UPDATE ON public.academic_resources FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();