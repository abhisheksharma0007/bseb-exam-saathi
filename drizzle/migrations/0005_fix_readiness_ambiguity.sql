
create or replace function public.readiness(_uid uuid default null) returns jsonb
language plpgsql stable security definer set search_path=public as $$
declare uid uuid := coalesce(_uid, auth.uid()); p record; total_ch int; v_mastery numeric; v_acc numeric; v_tests numeric; v_consist numeric; rev_due int; rev_total int; v_rev numeric; v_score numeric; w numeric;
begin
  if uid <> auth.uid() and not public.is_staff(auth.uid()) then raise exception 'forbidden'; end if;
  select * into p from public.profiles where id=uid;
  select count(*) into total_ch from public.chapters c join public.subjects s on s.id=c.subject_id
    where c.status='published' and s.class_level=p.class_level and ((p.class_level=10 and s.stream is null) or s.stream=p.stream);
  select sum(coalesce(m.mastery,0))::numeric / nullif(total_ch,0) into v_mastery from public.chapter_mastery(uid) m;
  select 100.0*avg(case when x.is_correct then 1 else 0 end) into v_acc from (select pa.is_correct from public.practice_answers pa where pa.user_id=uid and pa.created_at > now()-interval '30 days') x;
  select 100.0*avg(greatest(x.sc,0)/nullif(x.tt,0)) into v_tests from (select ta.score sc, ta.total*t.marks_per_question tt from public.test_attempts ta join public.tests t on t.id=ta.test_id where ta.user_id=uid and ta.submitted_at is not null order by ta.submitted_at desc limit 5) x;
  select 100.0*count(distinct pa.created_at::date)/14 into v_consist from public.practice_answers pa where pa.user_id=uid and pa.created_at > now()-interval '14 days';
  select count(*) filter (where ri.due_at<=current_date), count(*) into rev_due, rev_total from public.revision_items ri where ri.user_id=uid;
  v_rev := case when rev_total=0 then null else 100.0*(1 - rev_due::numeric/rev_total) end;
  v_score := 0; w := 0;
  if v_mastery is not null then v_score := v_score + 0.35*v_mastery; w := w + 0.35; end if;
  if v_acc is not null then v_score := v_score + 0.20*v_acc; w := w + 0.20; end if;
  if v_tests is not null then v_score := v_score + 0.25*v_tests; w := w + 0.25; end if;
  if v_consist is not null and v_consist > 0 then v_score := v_score + 0.10*v_consist; w := w + 0.10; end if;
  if v_rev is not null then v_score := v_score + 0.10*v_rev; w := w + 0.10; end if;
  return jsonb_build_object(
    'overall', case when w < 0.3 then null else round(v_score / w) end,
    'coverage_weight', round(w*100),
    'mastery', round(v_mastery), 'accuracy', round(v_acc), 'tests', round(v_tests), 'consistency', round(least(v_consist,100)), 'revision', round(v_rev),
    'revision_due', rev_due, 'chapters_total', total_ch);
end $$;
