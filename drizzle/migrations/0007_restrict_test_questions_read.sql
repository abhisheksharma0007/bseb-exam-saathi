DROP POLICY IF EXISTS "read test_questions" ON public.test_questions;
CREATE POLICY "read test_questions" ON public.test_questions FOR SELECT TO authenticated
USING (public.is_content_staff(auth.uid()) OR EXISTS (SELECT 1 FROM public.tests t WHERE t.id = test_id AND t.status = 'published'));