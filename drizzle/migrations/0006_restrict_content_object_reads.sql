ALTER POLICY "content read signed-in" ON storage.objects
TO authenticated
USING (
  bucket_id = 'content'
  AND (
    owner_id = (SELECT auth.uid()::text)
    OR public.is_staff((SELECT auth.uid()))
  )
);
COMMENT ON POLICY "content read signed-in" ON storage.objects IS 'Only the uploader or authorized staff may list content objects or create signed download URLs. Published educational materials remain accessible through the signed links stored on authorized notes.';