create policy "content staff upload" on storage.objects for insert to authenticated with check (bucket_id = 'content' and public.is_staff(auth.uid()));
create policy "content staff update" on storage.objects for update to authenticated using (bucket_id = 'content' and public.is_staff(auth.uid()));
create policy "content staff delete" on storage.objects for delete to authenticated using (bucket_id = 'content' and public.is_staff(auth.uid()));
-- staff need to read correct answers for editing
create or replace function public.admin_question_answers(_ids uuid[]) returns table(id uuid, correct_index int, explanation text)
language sql stable security definer set search_path=public as $$
  select q.id, q.correct_index, q.explanation from public.questions q where q.id = any(_ids) and public.is_content_staff(auth.uid()) $$;
grant execute on function public.admin_question_answers(uuid[]) to authenticated;
-- AI settings writable by super admin only (already), usage read by staff (already)
