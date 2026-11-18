
create table public.mistakes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  question_id uuid not null references public.questions(id) on delete cascade,
  chapter_id uuid, subject_id uuid,
  error_type text check (error_type in ('concept','calculation','memory','misread','formula','incomplete')),
  wrong_count int not null default 1,
  last_wrong_at timestamptz not null default now(),
  resolved boolean not null default false,
  resolved_at timestamptz,
  note text,
  created_at timestamptz not null default now(),
  unique(user_id, question_id)
);
create index on public.mistakes(user_id, resolved, last_wrong_at desc);
grant select, update, delete on public.mistakes to authenticated;
grant all on public.mistakes to service_role;
alter table public.mistakes enable row level security;
create policy "own mistakes read" on public.mistakes for select to authenticated using (user_id = auth.uid());
create policy "own mistakes delete" on public.mistakes for delete to authenticated using (user_id = auth.uid());
create policy "own mistakes update" on public.mistakes for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
-- students may only change error_type/note
create or replace function public.protect_mistake() returns trigger language plpgsql set search_path=public as $$
begin
  if current_setting('app.rpc', true) is distinct from '1' then
    new.wrong_count := old.wrong_count; new.resolved := old.resolved; new.resolved_at := old.resolved_at;
    new.last_wrong_at := old.last_wrong_at; new.question_id := old.question_id; new.user_id := old.user_id;
  end if;
  return new;
end $$;
create trigger mistakes_protect before update on public.mistakes for each row execute function public.protect_mistake();

create table public.revision_items (
  user_id uuid not null,
  question_id uuid not null references public.questions(id) on delete cascade,
  chapter_id uuid,
  stage int not null default 0,
  due_at date not null default current_date,
  last_reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (user_id, question_id)
);
create index on public.revision_items(user_id, due_at);
grant select on public.revision_items to authenticated;
grant all on public.revision_items to service_role;
alter table public.revision_items enable row level security;
create policy "own revision read" on public.revision_items for select to authenticated using (user_id = auth.uid());

insert into public.app_settings(key, value) values ('revision', '{"intervals":[1,3,7,14,30]}') on conflict (key) do nothing;

-- content review metadata + version history
alter table public.questions add column if not exists reviewed_by uuid, add column if not exists reviewed_at timestamptz;
alter table public.notes add column if not exists reviewed_by uuid, add column if not exists reviewed_at timestamptz;
create table public.content_versions (
  id uuid primary key default gen_random_uuid(),
  entity text not null,
  entity_id uuid not null,
  snapshot jsonb not null,
  changed_by uuid,
  created_at timestamptz not null default now()
);
create index on public.content_versions(entity, entity_id, created_at desc);
grant select on public.content_versions to authenticated;
grant all on public.content_versions to service_role;
alter table public.content_versions enable row level security;
create policy "staff versions" on public.content_versions for select to authenticated using (public.is_content_staff(auth.uid()));

create or replace function public.question_guard() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.status = 'published' then
    if new.qtype = 'mcq' and (jsonb_array_length(new.options) <> 4 or new.correct_index is null or new.correct_index not between 0 and 3
       or exists (select 1 from jsonb_array_elements_text(new.options) o where trim(o) = '')) then
      raise exception 'MCQ cannot be published without 4 options and a valid correct answer';
    end if;
  end if;
  if tg_op = 'UPDATE' then
    insert into public.content_versions(entity, entity_id, snapshot, changed_by) values ('question', old.id, to_jsonb(old), auth.uid());
    if new.status in ('verified','published') and old.status not in ('verified','published') then new.reviewed_by := auth.uid(); new.reviewed_at := now(); end if;
  end if;
  return new;
end $$;
create trigger questions_guard before insert or update on public.questions for each row execute function public.question_guard();

create or replace function public.note_version() returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.content_versions(entity, entity_id, snapshot, changed_by) values ('note', old.id, to_jsonb(old), auth.uid());
  if new.status in ('verified','published') and old.status not in ('verified','published') then new.reviewed_by := auth.uid(); new.reviewed_at := now(); end if;
  return new;
end $$;
create trigger notes_version before update on public.notes for each row execute function public.note_version();

-- check_answer now feeds mistakes + revision
create or replace function public.check_answer(_question_id uuid, _selected integer) returns jsonb
language plpgsql security definer set search_path=public as $$
declare q record; ok boolean; iv jsonb; st int;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  select * into q from public.questions where id=_question_id and status='published' and deleted_at is null;
  if not found then raise exception 'question not found'; end if;
  if _selected not between 0 and 3 then raise exception 'invalid option'; end if;
  ok := q.correct_index = _selected;
  insert into public.practice_answers(user_id, question_id, chapter_id, subject_id, selected_index, is_correct)
  values (auth.uid(), q.id, q.chapter_id, q.subject_id, _selected, ok);
  perform set_config('app.rpc','1',true);
  select coalesce(value->'intervals','[1,3,7,14,30]'::jsonb) into iv from public.app_settings where key='revision';
  iv := coalesce(iv,'[1,3,7,14,30]'::jsonb);
  if ok then
    update public.mistakes set resolved=true, resolved_at=now() where user_id=auth.uid() and question_id=q.id and not resolved;
    select stage into st from public.revision_items where user_id=auth.uid() and question_id=q.id;
    if found then
      if st + 1 >= jsonb_array_length(iv) then delete from public.revision_items where user_id=auth.uid() and question_id=q.id;
      else update public.revision_items set stage=st+1, due_at=current_date + (iv->>(st+1))::int, last_reviewed_at=now() where user_id=auth.uid() and question_id=q.id; end if;
    end if;
  else
    insert into public.mistakes(user_id, question_id, chapter_id, subject_id) values (auth.uid(), q.id, q.chapter_id, q.subject_id)
    on conflict (user_id, question_id) do update set wrong_count = mistakes.wrong_count + 1, last_wrong_at=now(), resolved=false, resolved_at=null;
    insert into public.revision_items(user_id, question_id, chapter_id, stage, due_at, last_reviewed_at) values (auth.uid(), q.id, q.chapter_id, 0, current_date + (iv->>0)::int, now())
    on conflict (user_id, question_id) do update set stage=0, due_at=current_date + (iv->>0)::int, last_reviewed_at=now();
  end if;
  perform public.bump_activity(auth.uid(), case when ok then 2 else 0 end);
  return jsonb_build_object('correct', ok, 'correct_index', q.correct_index, 'explanation', q.explanation);
end $$;

-- mastery: recency-weighted accuracy over last 30 answers per chapter, needs >=5 answers
create or replace function public.chapter_mastery(_uid uuid default null) returns table(chapter_id uuid, subject_id uuid, answered int, correct int, mastery int)
language sql stable security definer set search_path=public as $$
  with u as (select coalesce(_uid, auth.uid()) id),
  r as (select pa.chapter_id, pa.subject_id, pa.is_correct, row_number() over (partition by pa.chapter_id order by pa.created_at desc) rn
        from public.practice_answers pa, u where pa.user_id = u.id and pa.chapter_id is not null
        and (u.id = auth.uid() or public.is_staff(auth.uid())))
  select chapter_id, max(subject_id::text)::uuid, count(*)::int, count(*) filter (where is_correct)::int,
    case when count(*) < 5 then null else round(100.0 * sum(case when is_correct then 1.0/rn^0.3 else 0 end) / sum(1.0/rn^0.3))::int end
  from r where rn <= 30 group by chapter_id $$;
grant execute on function public.chapter_mastery(uuid) to authenticated;

-- adaptive selection
create or replace function public.adaptive_questions(_subject_ids uuid[], _chapter_id uuid default null, _n int default 10)
returns table(id uuid, reason text) language plpgsql stable security definer set search_path=public as $$
declare acc numeric; target text; uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not authenticated'; end if;
  select avg(case when is_correct then 1 else 0 end) into acc from (select is_correct from public.practice_answers where user_id=uid order by created_at desc limit 10) x;
  target := case when acc is null then 'easy' when acc >= 0.8 then 'hard' when acc >= 0.5 then 'medium' else 'easy' end;
  return query
  with weak as (select m.chapter_id from public.chapter_mastery(uid) m where m.mastery is not null and m.mastery < 60),
  pool as (
    select q.id, q.difficulty, q.chapter_id,
      exists(select 1 from public.mistakes mi where mi.user_id=uid and mi.question_id=q.id and not mi.resolved) as wrong,
      exists(select 1 from public.practice_answers p where p.user_id=uid and p.question_id=q.id) as seen
    from public.questions q
    where q.status='published' and q.deleted_at is null and q.qtype='mcq' and q.subject_id = any(_subject_ids)
      and (_chapter_id is null or q.chapter_id=_chapter_id)
  )
  select p.id, case when p.wrong then 'पहले गलत हुआ' when p.chapter_id in (select chapter_id from weak) then 'कमज़ोर अध्याय' when not p.seen then 'नया प्रश्न' else 'दोहराव' end
  from pool p
  order by (case when p.wrong then 3 else 0 end) + (case when p.chapter_id in (select chapter_id from weak) then 2 else 0 end)
         + (case when p.difficulty = target then 2 else 0 end) + (case when not p.seen then 1 else 0 end) + random() desc
  limit greatest(1, least(_n, 30));
end $$;
grant execute on function public.adaptive_questions(uuid[], uuid, int) to authenticated;

-- readiness with transparent components (0-100 each, null if no data)
create or replace function public.readiness(_uid uuid default null) returns jsonb
language plpgsql stable security definer set search_path=public as $$
declare uid uuid := coalesce(_uid, auth.uid()); p record; total_ch int; mastery_avg numeric; acc numeric; tests numeric; consist numeric; rev_due int; rev_total int; revision numeric; score numeric; w numeric; parts numeric;
begin
  if uid <> auth.uid() and not public.is_staff(auth.uid()) then raise exception 'forbidden'; end if;
  select * into p from public.profiles where id=uid;
  select count(*) into total_ch from public.chapters c join public.subjects s on s.id=c.subject_id
    where c.status='published' and s.class_level=p.class_level and (p.class_level=10 and s.stream is null or s.stream=p.stream);
  select sum(coalesce(m.mastery,0))::numeric / nullif(total_ch,0) into mastery_avg from public.chapter_mastery(uid) m;
  select 100.0*avg(case when is_correct then 1 else 0 end) into acc from (select is_correct from public.practice_answers where user_id=uid and created_at > now()-interval '30 days') x;
  select 100.0*avg(score/nullif(total,0)) into tests from (select score,total from public.test_attempts where user_id=uid and submitted_at is not null order by submitted_at desc limit 5) x;
  select 100.0*count(distinct created_at::date)/14 into consist from public.practice_answers where user_id=uid and created_at > now()-interval '14 days';
  select count(*) filter (where due_at<=current_date), count(*) into rev_due, rev_total from public.revision_items where user_id=uid;
  revision := case when rev_total=0 then null else 100.0*(1 - rev_due::numeric/rev_total) end;
  score := 0; w := 0;
  if mastery_avg is not null then score := score + 0.35*mastery_avg; w := w + 0.35; end if;
  if acc is not null then score := score + 0.20*acc; w := w + 0.20; end if;
  if tests is not null then score := score + 0.25*tests; w := w + 0.25; end if;
  if consist is not null and consist > 0 then score := score + 0.10*consist; w := w + 0.10; end if;
  if revision is not null then score := score + 0.10*revision; w := w + 0.10; end if;
  return jsonb_build_object(
    'overall', case when w < 0.3 then null else round(score / w) end,
    'coverage_weight', round(w*100),
    'mastery', round(mastery_avg), 'accuracy', round(acc), 'tests', round(tests), 'consistency', round(least(consist,100)), 'revision', round(revision),
    'revision_due', rev_due, 'chapters_total', total_ch);
end $$;
grant execute on function public.readiness(uuid) to authenticated;

-- admin insights (real aggregates only)
create or replace function public.admin_insights(_days int default 7, _class int default null) returns jsonb
language plpgsql stable security definer set search_path=public as $$
declare since timestamptz := now() - make_interval(days => _days); r jsonb;
begin
  if not public.is_staff(auth.uid()) then raise exception 'forbidden'; end if;
  select jsonb_build_object(
    'dau', (select count(distinct user_id) from public.practice_answers where created_at > now()-interval '1 day'),
    'wau', (select count(distinct user_id) from public.practice_answers where created_at > now()-interval '7 days'),
    'retention', (select round(100.0*count(*) filter (where exists(select 1 from public.practice_answers pa where pa.user_id=p.id and pa.created_at > p.created_at + interval '7 days')) / nullif(count(*),0))
                  from public.profiles p where p.created_at < now()-interval '7 days'),
    'subjects', (select coalesce(jsonb_agg(x order by x->>'answers' desc),'[]') from (select jsonb_build_object('name', s.name_hi, 'class', s.class_level, 'stream', s.stream, 'answers', count(*), 'wrong_rate', round(100.0*count(*) filter (where not pa.is_correct)/count(*))) x
                 from public.practice_answers pa join public.subjects s on s.id=pa.subject_id where pa.created_at > since and (_class is null or s.class_level=_class) group by s.id, s.name_hi, s.class_level, s.stream) t),
    'hard_chapters', (select coalesce(jsonb_agg(x),'[]') from (select jsonb_build_object('chapter', c.title_hi, 'subject', s.name_hi, 'class', s.class_level, 'answers', count(*), 'wrong_rate', round(100.0*count(*) filter (where not pa.is_correct)/count(*))) x
                 from public.practice_answers pa join public.chapters c on c.id=pa.chapter_id join public.subjects s on s.id=c.subject_id where pa.created_at > since and (_class is null or s.class_level=_class)
                 group by c.id, c.title_hi, s.name_hi, s.class_level having count(*) >= 10 order by count(*) filter (where not pa.is_correct)::numeric/count(*) desc limit 5) t),
    'wrong_questions', (select coalesce(jsonb_agg(x),'[]') from (select jsonb_build_object('id', q.id, 'text', left(q.question_text,120), 'wrong', count(*)) x from public.practice_answers pa join public.questions q on q.id=pa.question_id
                 where pa.created_at > since and not pa.is_correct group by q.id order by count(*) desc limit 5) t),
    'reported', (select coalesce(jsonb_agg(x),'[]') from (select jsonb_build_object('id', q.id, 'text', left(q.question_text,120), 'reports', count(*)) x from public.question_reports r join public.questions q on q.id=r.question_id
                 where r.status='open' group by q.id having count(*) >= 2 order by count(*) desc limit 5) t),
    'tests_completed', (select count(*) from public.test_attempts where submitted_at > since),
    'top_bookmarked', (select coalesce(jsonb_agg(x),'[]') from (select jsonb_build_object('text', left(q.question_text,100), 'n', count(*)) x from public.bookmarks b join public.questions q on q.id=b.question_id group by q.id order by count(*) desc limit 5) t)
  ) into r;
  return r;
end $$;
grant execute on function public.admin_insights(int, int) to authenticated;
