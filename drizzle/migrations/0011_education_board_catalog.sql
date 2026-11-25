CREATE TABLE public.education_boards (code text PRIMARY KEY CHECK (code ~ '^[A-Z][A-Z0-9_]{1,19}$'), name_hi text NOT NULL, name_en text NOT NULL, region text NOT NULL DEFAULT 'India', is_active boolean NOT NULL DEFAULT true, sort_order integer NOT NULL DEFAULT 0);
GRANT SELECT ON public.education_boards TO anon, authenticated;
GRANT INSERT, UPDATE ON public.education_boards TO authenticated;
GRANT ALL ON public.education_boards TO service_role;
ALTER TABLE public.education_boards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Active boards are public" ON public.education_boards FOR SELECT TO anon, authenticated USING (is_active OR public.is_content_staff(auth.uid()));
CREATE POLICY "Content staff add boards" ON public.education_boards FOR INSERT TO authenticated WITH CHECK (public.is_content_staff(auth.uid()));
CREATE POLICY "Content staff edit boards" ON public.education_boards FOR UPDATE TO authenticated USING (public.is_content_staff(auth.uid())) WITH CHECK (public.is_content_staff(auth.uid()));