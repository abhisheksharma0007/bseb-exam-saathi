
create type public.app_role as enum ('super_admin','content_admin','question_editor','support_admin','student');
create type public.content_status as enum ('draft','under_review','verified','published','rejected','archived');
create type public.question_source_type as enum ('official_pyq','official_model','practice','ai_generated','demo');

create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path=public as $$
begin new.updated_at = now(); return new; end $$;

-- profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  mobile text,
  class_level int check (class_level in (10,12)),
  stream text check (stream in ('science','arts','commerce')),
  medium text not null default 'hindi' check (medium in ('hindi','english')),
  session_label text,
  avatar_url text,
  daily_goal_minutes int not null default 60,
  xp int not null default 0,
  current_streak int not null default 0,
  last_active_date date,
  leaderboard_visible boolean not null default true,
  is_suspended boolean not null default false,
  deletion_requested_at timestamptz,
  onboarded boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  created_at timestamptz not null default now(),
  unique(user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role) returns boolean
language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.user_roles where user_id=_user_id and role=_role) $$;

create or replace function public.is_staff(_user_id uuid) returns boolean
language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.user_roles where user_id=_user_id and role in ('super_admin','content_admin','question_editor','support_admin')) $$;

create or replace function public.is_content_staff(_user_id uuid) returns boolean
language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.user_roles where user_id=_user_id and role in ('super_admin','content_admin','question_editor')) $$;

create policy "own roles read" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.is_staff(auth.uid()));
create policy "super admin manage roles" on public.user_roles for all to authenticated using (public.has_role(auth.uid(),'super_admin')) with check (public.has_role(auth.uid(),'super_admin'));

create policy "own profile read" on public.profiles for select to authenticated using (id = auth.uid() or public.is_staff(auth.uid()));
create policy "own profile insert" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "own profile update" on public.profiles for update to authenticated using (id = auth.uid() or public.has_role(auth.uid(),'super_admin'));

-- prevent students from editing xp/suspension
create or replace function public.protect_profile_fields() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if not public.is_staff(auth.uid()) and auth.uid() is not null then
    new.xp := old.xp; new.is_suspended := old.is_suspended; new.current_streak := old.current_streak; new.last_active_date := old.last_active_date;
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger profiles_protect before update on public.profiles for each row execute function public.protect_profile_fields();

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
declare m jsonb := coalesce(new.raw_user_meta_data,'{}'::jsonb);
begin
  insert into public.profiles(id, full_name, mobile, class_level, stream, medium, session_label, onboarded)
  values (new.id,
    coalesce(m->>'full_name', m->>'name', ''),
    nullif(m->>'mobile',''),
    nullif(m->>'class_level','')::int,
    nullif(m->>'stream',''),
    coalesce(nullif(m->>'medium',''),'hindi'),
    nullif(m->>'session_label',''),
    (m->>'class_level') is not null);
  insert into public.user_roles(user_id, role) values (new.id, 'student');
  if not exists (select 1 from public.user_roles where role='super_admin') then
    insert into public.user_roles(user_id, role) values (new.id, 'super_admin');
  end if;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- academic structure
create table public.academic_sessions (
  id uuid primary key default gen_random_uuid(),
  label text not null unique,
  is_current boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  class_level int not null check (class_level in (10,12)),
  stream text check (stream in ('science','arts','commerce')),
  name_hi text not null,
  name_en text not null,
  icon text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.subjects(class_level, stream);
create table public.chapters (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  title_hi text not null,
  title_en text,
  overview text,
  objectives text,
  estimated_minutes int not null default 45,
  sort_order int not null default 0,
  status content_status not null default 'draft',
  source_reference text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.chapters(subject_id, sort_order);
create table public.topics (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  title text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create table public.notes (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  kind text not null default 'detailed' check (kind in ('detailed','revision','definitions','formulas','key_facts')),
  medium text not null default 'hindi',
  title text not null,
  body text not null default '',
  pdf_url text,
  status content_status not null default 'draft',
  source_reference text,
  is_demo boolean not null default false,
  publish_at timestamptz,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.notes(chapter_id);
create table public.flashcards (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  front text not null, back text not null,
  status content_status not null default 'draft',
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid references public.chapters(id) on delete set null,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  topic_id uuid references public.topics(id) on delete set null,
  qtype text not null default 'mcq' check (qtype in ('mcq','short','long')),
  question_text text not null,
  options jsonb not null default '[]'::jsonb,
  correct_index int,
  explanation text,
  model_answer text,
  difficulty text not null default 'medium' check (difficulty in ('easy','medium','hard')),
  medium text not null default 'hindi',
  marks numeric not null default 1,
  source_type question_source_type not null default 'practice',
  source_reference text,
  year int,
  is_vvi boolean not null default false,
  status content_status not null default 'draft',
  fingerprint text generated always as (md5(lower(regexp_replace(question_text,'\s+','','g')))) stored,
  created_by uuid,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index questions_fingerprint_uq on public.questions(subject_id, fingerprint) where deleted_at is null;
create index on public.questions(chapter_id);
create index on public.questions(status);

create table public.tests (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  class_level int not null,
  stream text,
  subject_id uuid references public.subjects(id) on delete set null,
  test_type text not null default 'subject' check (test_type in ('full','subject','chapter','model','pyq','custom')),
  duration_minutes int not null default 30,
  marks_per_question numeric not null default 1,
  negative_marks numeric not null default 0,
  max_attempts int not null default 3,
  starts_at timestamptz,
  status content_status not null default 'draft',
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.test_questions (
  test_id uuid not null references public.tests(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  sort_order int not null default 0,
  primary key(test_id, question_id)
);
create table public.test_attempts (
  id uuid primary key default gen_random_uuid(),
  test_id uuid not null references public.tests(id) on delete cascade,
  user_id uuid not null,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  score numeric, correct int, incorrect int, unattempted int, total int,
  created_at timestamptz not null default now()
);
create index on public.test_attempts(user_id);
create table public.test_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.test_attempts(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  selected_index int,
  is_correct boolean,
  unique(attempt_id, question_id)
);
create table public.practice_answers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  question_id uuid not null references public.questions(id) on delete cascade,
  chapter_id uuid,
  subject_id uuid,
  selected_index int not null,
  is_correct boolean not null,
  created_at timestamptz not null default now()
);
create index on public.practice_answers(user_id, created_at desc);
create table public.bookmarks (
  user_id uuid not null,
  question_id uuid not null references public.questions(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(user_id, question_id)
);
create table public.question_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  question_id uuid not null references public.questions(id) on delete cascade,
  reason text not null,
  status text not null default 'open' check (status in ('open','resolved','rejected')),
  created_at timestamptz not null default now()
);
create table public.study_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  title text not null,
  chapter_id uuid references public.chapters(id) on delete set null,
  due_date date not null default current_date,
  done boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.study_tasks(user_id, due_date);
create table public.chapter_progress (
  user_id uuid not null,
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  completed boolean not null default false,
  last_studied_at timestamptz not null default now(),
  primary key(user_id, chapter_id)
);
create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  category text not null default 'platform' check (category in ('platform','material','mock_test','model_paper','update','exam')),
  target_class int, target_stream text, target_medium text,
  source_url text,
  is_official boolean not null default false,
  status content_status not null default 'draft',
  publish_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create table public.announcement_reads (
  user_id uuid not null,
  announcement_id uuid not null references public.announcements(id) on delete cascade,
  read_at timestamptz not null default now(),
  primary key(user_id, announcement_id)
);
create table public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  category text not null default 'general' check (category in ('general','content_correction','wrong_answer','ai_feedback','account','deletion_request')),
  subject text not null,
  message text not null,
  status text not null default 'open' check (status in ('open','in_progress','resolved','reopened')),
  admin_reply text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  title text not null default 'नई बातचीत',
  chapter_id uuid references public.chapters(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.ai_conversations(id) on delete cascade,
  user_id uuid not null,
  role text not null check (role in ('user','assistant')),
  content text not null,
  created_at timestamptz not null default now()
);
create index on public.ai_messages(conversation_id, created_at);
create table public.ai_usage_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  feature text not null,
  model text,
  input_tokens int, output_tokens int,
  status text not null default 'ok',
  error text,
  created_at timestamptz not null default now()
);
create index on public.ai_usage_logs(user_id, created_at);
create table public.plans (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  price_inr numeric not null default 0,
  validity_days int,
  daily_ai_limit int not null default 10,
  daily_mcq_limit int,
  features jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  plan_id uuid not null references public.plans(id),
  status text not null default 'active' check (status in ('active','expired','cancelled')),
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
create table public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null,
  action text not null,
  entity text,
  entity_id text,
  details jsonb,
  created_at timestamptz not null default now()
);

-- grants
grant select on public.academic_sessions, public.subjects, public.chapters, public.topics, public.notes, public.flashcards, public.tests, public.test_questions, public.announcements, public.plans to anon, authenticated;
grant insert, update, delete on public.academic_sessions, public.subjects, public.chapters, public.topics, public.notes, public.flashcards, public.tests, public.test_questions, public.announcements, public.plans, public.app_settings to authenticated;
grant select on public.app_settings to anon, authenticated;
grant select (id, chapter_id, subject_id, topic_id, qtype, question_text, options, difficulty, medium, marks, source_type, source_reference, year, is_vvi, status, created_at, model_answer) on public.questions to authenticated;
grant insert, update, delete on public.questions to authenticated;
grant select, insert, update, delete on public.test_attempts, public.test_answers, public.practice_answers, public.bookmarks, public.question_reports, public.study_tasks, public.chapter_progress, public.announcement_reads, public.support_tickets, public.ai_conversations, public.ai_messages, public.subscriptions to authenticated;
grant select, insert on public.ai_usage_logs, public.admin_audit_logs to authenticated;
grant all on all tables in schema public to service_role;

-- RLS
do $$ declare t text; begin
  foreach t in array array['academic_sessions','subjects','chapters','topics','notes','flashcards','questions','tests','test_questions','test_attempts','test_answers','practice_answers','bookmarks','question_reports','study_tasks','chapter_progress','announcements','announcement_reads','support_tickets','ai_conversations','ai_messages','ai_usage_logs','plans','subscriptions','app_settings','admin_audit_logs'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

create policy "read sessions" on public.academic_sessions for select using (true);
create policy "staff sessions" on public.academic_sessions for all to authenticated using (public.is_content_staff(auth.uid())) with check (public.is_content_staff(auth.uid()));
create policy "read subjects" on public.subjects for select using (is_active or public.is_content_staff(auth.uid()));
create policy "staff subjects" on public.subjects for all to authenticated using (public.is_content_staff(auth.uid())) with check (public.is_content_staff(auth.uid()));
create policy "read chapters" on public.chapters for select using (status='published' or public.is_content_staff(auth.uid()));
create policy "staff chapters" on public.chapters for all to authenticated using (public.is_content_staff(auth.uid())) with check (public.is_content_staff(auth.uid()));
create policy "read topics" on public.topics for select using (true);
create policy "staff topics" on public.topics for all to authenticated using (public.is_content_staff(auth.uid())) with check (public.is_content_staff(auth.uid()));
create policy "read notes" on public.notes for select using ((status='published' and (publish_at is null or publish_at<=now())) or public.is_content_staff(auth.uid()));
create policy "staff notes" on public.notes for all to authenticated using (public.is_content_staff(auth.uid())) with check (public.is_content_staff(auth.uid()));
create policy "read flashcards" on public.flashcards for select using (status='published' or public.is_content_staff(auth.uid()));
create policy "staff flashcards" on public.flashcards for all to authenticated using (public.is_content_staff(auth.uid())) with check (public.is_content_staff(auth.uid()));
create policy "read questions" on public.questions for select to authenticated using ((status='published' and deleted_at is null) or public.is_content_staff(auth.uid()));
create policy "staff questions" on public.questions for all to authenticated using (public.is_content_staff(auth.uid())) with check (public.is_content_staff(auth.uid()));
create policy "read tests" on public.tests for select using (status='published' or public.is_content_staff(auth.uid()));
create policy "staff tests" on public.tests for all to authenticated using (public.is_content_staff(auth.uid())) with check (public.is_content_staff(auth.uid()));
create policy "read test_questions" on public.test_questions for select using (true);
create policy "staff test_questions" on public.test_questions for all to authenticated using (public.is_content_staff(auth.uid())) with check (public.is_content_staff(auth.uid()));
create policy "read announcements" on public.announcements for select using ((status='published' and publish_at<=now()) or public.is_staff(auth.uid()));
create policy "staff announcements" on public.announcements for all to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
create policy "read plans" on public.plans for select using (is_active or public.is_staff(auth.uid()));
create policy "admin plans" on public.plans for all to authenticated using (public.has_role(auth.uid(),'super_admin')) with check (public.has_role(auth.uid(),'super_admin'));
create policy "read settings" on public.app_settings for select using (key not like 'secret%');
create policy "admin settings" on public.app_settings for all to authenticated using (public.has_role(auth.uid(),'super_admin')) with check (public.has_role(auth.uid(),'super_admin'));

-- attempts/answers written only via RPC; read own
create policy "own attempts" on public.test_attempts for select to authenticated using (user_id=auth.uid() or public.is_staff(auth.uid()));
create policy "own test answers" on public.test_answers for select to authenticated using (exists(select 1 from public.test_attempts a where a.id=attempt_id and (a.user_id=auth.uid() or public.is_staff(auth.uid()))));
create policy "own practice" on public.practice_answers for select to authenticated using (user_id=auth.uid() or public.is_staff(auth.uid()));
create policy "own bookmarks" on public.bookmarks for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy "own reports insert" on public.question_reports for insert to authenticated with check (user_id=auth.uid());
create policy "reports read" on public.question_reports for select to authenticated using (user_id=auth.uid() or public.is_staff(auth.uid()));
create policy "reports staff update" on public.question_reports for update to authenticated using (public.is_staff(auth.uid()));
create policy "own tasks" on public.study_tasks for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy "own chapter progress" on public.chapter_progress for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy "staff chapter progress" on public.chapter_progress for select to authenticated using (public.is_staff(auth.uid()));
create policy "own reads" on public.announcement_reads for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy "own tickets read" on public.support_tickets for select to authenticated using (user_id=auth.uid() or public.is_staff(auth.uid()));
create policy "own tickets insert" on public.support_tickets for insert to authenticated with check (user_id=auth.uid());
create policy "tickets update" on public.support_tickets for update to authenticated using (user_id=auth.uid() or public.is_staff(auth.uid()));
create policy "own convos" on public.ai_conversations for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy "own ai msgs" on public.ai_messages for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy "usage read" on public.ai_usage_logs for select to authenticated using (user_id=auth.uid() or public.is_staff(auth.uid()));
create policy "usage insert own" on public.ai_usage_logs for insert to authenticated with check (user_id=auth.uid());
create policy "own subs" on public.subscriptions for select to authenticated using (user_id=auth.uid() or public.is_staff(auth.uid()));
create policy "admin subs" on public.subscriptions for all to authenticated using (public.has_role(auth.uid(),'super_admin')) with check (public.has_role(auth.uid(),'super_admin'));
create policy "audit read" on public.admin_audit_logs for select to authenticated using (public.has_role(auth.uid(),'super_admin'));
create policy "audit insert" on public.admin_audit_logs for insert to authenticated with check (actor_id=auth.uid() and public.is_staff(auth.uid()));

-- streak / xp helper
create or replace function public.bump_activity(_uid uuid, _xp int) returns void language plpgsql security definer set search_path=public as $$
declare last date;
begin
  select last_active_date into last from public.profiles where id=_uid;
  update public.profiles set xp = xp + _xp,
    current_streak = case when last = current_date then current_streak when last = current_date - 1 then current_streak + 1 else 1 end,
    last_active_date = current_date
  where id=_uid;
end $$;
revoke execute on function public.bump_activity(uuid,int) from public, anon, authenticated;

-- practice answer check (server-side scoring)
create or replace function public.check_answer(_question_id uuid, _selected int)
returns jsonb language plpgsql security definer set search_path=public as $$
declare q record; ok boolean;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  select * into q from public.questions where id=_question_id and status='published' and deleted_at is null;
  if not found then raise exception 'question not found'; end if;
  ok := q.correct_index = _selected;
  insert into public.practice_answers(user_id, question_id, chapter_id, subject_id, selected_index, is_correct)
  values (auth.uid(), q.id, q.chapter_id, q.subject_id, _selected, ok);
  perform public.bump_activity(auth.uid(), case when ok then 2 else 0 end);
  return jsonb_build_object('correct', ok, 'correct_index', q.correct_index, 'explanation', q.explanation);
end $$;
grant execute on function public.check_answer(uuid,int) to authenticated;

create or replace function public.start_test(_test_id uuid) returns uuid language plpgsql security definer set search_path=public as $$
declare t record; n int; aid uuid;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  select * into t from public.tests where id=_test_id and status='published';
  if not found then raise exception 'test not found'; end if;
  select count(*) into n from public.test_attempts where test_id=_test_id and user_id=auth.uid() and submitted_at is not null;
  if n >= t.max_attempts then raise exception 'attempt limit reached'; end if;
  insert into public.test_attempts(test_id, user_id) values (_test_id, auth.uid()) returning id into aid;
  return aid;
end $$;
grant execute on function public.start_test(uuid) to authenticated;

create or replace function public.submit_test(_attempt_id uuid, _answers jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare a record; t record; c int:=0; w int:=0; u int:=0; tot int:=0; tq record; sel int; sc numeric;
begin
  select * into a from public.test_attempts where id=_attempt_id and user_id=auth.uid();
  if not found then raise exception 'attempt not found'; end if;
  if a.submitted_at is not null then raise exception 'already submitted'; end if;
  select * into t from public.tests where id=a.test_id;
  for tq in select q.id, q.correct_index from public.test_questions x join public.questions q on q.id=x.question_id where x.test_id=a.test_id loop
    tot := tot + 1;
    sel := nullif(_answers->>(tq.id::text),'')::int;
    if sel is null then u := u+1;
    elsif sel = tq.correct_index then c := c+1;
    else w := w+1; end if;
    insert into public.test_answers(attempt_id, question_id, selected_index, is_correct)
    values (_attempt_id, tq.id, sel, case when sel is null then null else sel=tq.correct_index end);
  end loop;
  sc := c*t.marks_per_question - w*t.negative_marks;
  update public.test_attempts set submitted_at=now(), score=sc, correct=c, incorrect=w, unattempted=u, total=tot where id=_attempt_id;
  perform public.bump_activity(auth.uid(), c*3);
  return jsonb_build_object('score',sc,'correct',c,'incorrect',w,'unattempted',u,'total',tot);
end $$;
grant execute on function public.submit_test(uuid,jsonb) to authenticated;

-- review after submit: answers with correct index
create or replace function public.attempt_review(_attempt_id uuid) returns table(question_id uuid, question_text text, options jsonb, selected_index int, correct_index int, explanation text, chapter_id uuid)
language sql stable security definer set search_path=public as $$
  select q.id, q.question_text, q.options, ta.selected_index, q.correct_index, q.explanation, q.chapter_id
  from public.test_answers ta join public.test_attempts a on a.id=ta.attempt_id join public.questions q on q.id=ta.question_id
  where ta.attempt_id=_attempt_id and (a.user_id=auth.uid() or public.is_staff(auth.uid())) and a.submitted_at is not null $$;
grant execute on function public.attempt_review(uuid) to authenticated;

-- leaderboard (no private info)
create or replace function public.leaderboard(_class int) returns table(rank bigint, display_name text, xp int, streak int)
language sql stable security definer set search_path=public as $$
  select row_number() over (order by xp desc), split_part(full_name,' ',1) || ' ' || left(coalesce(nullif(split_part(full_name,' ',2),''),''),1), xp, current_streak
  from public.profiles where leaderboard_visible and not is_suspended and (_class is null or class_level=_class) order by xp desc limit 50 $$;
grant execute on function public.leaderboard(int) to authenticated;

create trigger t_subjects before update on public.subjects for each row execute function public.touch_updated_at();
create trigger t_chapters before update on public.chapters for each row execute function public.touch_updated_at();
create trigger t_notes before update on public.notes for each row execute function public.touch_updated_at();
create trigger t_questions before update on public.questions for each row execute function public.touch_updated_at();
create trigger t_tests before update on public.tests for each row execute function public.touch_updated_at();
create trigger t_tickets before update on public.support_tickets for each row execute function public.touch_updated_at();

-- ===== seed: structure + clearly-labelled DEMO content =====
insert into public.academic_sessions(label, is_current) values ('2025-26', false), ('2026-27', true);

insert into public.subjects(class_level, stream, name_hi, name_en, icon, sort_order) values
 (10,null,'गणित','Mathematics','calculator',1),(10,null,'विज्ञान','Science','flask',2),(10,null,'सामाजिक विज्ञान','Social Science','globe',3),(10,null,'हिंदी','Hindi','book',4),(10,null,'अंग्रेज़ी','English','languages',5),(10,null,'संस्कृत','Sanskrit','scroll',6),
 (12,'science','भौतिकी','Physics','atom',1),(12,'science','रसायन विज्ञान','Chemistry','flask',2),(12,'science','गणित','Mathematics','calculator',3),(12,'science','जीव विज्ञान','Biology','leaf',4),(12,'science','हिंदी','Hindi','book',5),(12,'science','अंग्रेज़ी','English','languages',6),
 (12,'arts','इतिहास','History','landmark',1),(12,'arts','भूगोल','Geography','globe',2),(12,'arts','राजनीति विज्ञान','Political Science','scale',3),(12,'arts','अर्थशास्त्र','Economics','trending-up',4),(12,'arts','समाजशास्त्र','Sociology','users',5),(12,'arts','मनोविज्ञान','Psychology','brain',6),(12,'arts','हिंदी','Hindi','book',7),(12,'arts','अंग्रेज़ी','English','languages',8),
 (12,'commerce','लेखाशास्त्र','Accountancy','receipt',1),(12,'commerce','व्यवसाय अध्ययन','Business Studies','briefcase',2),(12,'commerce','अर्थशास्त्र','Economics','trending-up',3),(12,'commerce','गणित','Mathematics','calculator',4),(12,'commerce','हिंदी','Hindi','book',5),(12,'commerce','अंग्रेज़ी','English','languages',6);

-- one demo chapter per class-10 maths & science, class-12 physics
insert into public.chapters(subject_id, title_hi, title_en, overview, objectives, estimated_minutes, sort_order, status, source_reference, is_demo)
select id, 'डेमो अध्याय — नमूना सामग्री', 'Demo Chapter — Sample Content',
 'यह केवल प्लेटफ़ॉर्म दिखाने के लिए डेमो अध्याय है। असली अध्याय सत्यापित BSEB पाठ्यक्रम से एडमिन द्वारा जोड़े जाएँगे।',
 'प्लेटफ़ॉर्म की सुविधाएँ समझना' , 30, 1, 'published', 'Demo data — not official', true
from public.subjects where (class_level=10 and name_en in ('Mathematics','Science')) or (class_level=12 and name_en='Physics');

insert into public.notes(chapter_id, kind, title, body, status, source_reference, is_demo)
select id, 'detailed', 'डेमो नोट्स', E'## डेमो नोट्स\n\nयह नमूना नोट है। एडमिन पैनल से असली, सत्यापित नोट्स जोड़े जा सकते हैं।\n\n- मुख्य बिंदु 1\n- मुख्य बिंदु 2', 'published', 'Demo', true from public.chapters where is_demo;
insert into public.notes(chapter_id, kind, title, body, status, source_reference, is_demo)
select id, 'formulas', 'डेमो सूत्र', E'(a + b)² = a² + 2ab + b²\n\nक्षेत्रफल = लंबाई × चौड़ाई', 'published', 'Demo', true from public.chapters c where is_demo;
insert into public.flashcards(chapter_id, front, back, status, is_demo)
select id, '(a+b)² का सूत्र क्या है?', 'a² + 2ab + b²', 'published', true from public.chapters where is_demo;
insert into public.flashcards(chapter_id, front, back, status, is_demo)
select id, 'पानी का रासायनिक सूत्र?', 'H₂O', 'published', true from public.chapters where is_demo;

insert into public.questions(chapter_id, subject_id, question_text, options, correct_index, explanation, difficulty, source_type, source_reference, status, is_vvi)
select c.id, c.subject_id, v.q, v.o::jsonb, v.ci, v.e, v.d, 'demo', 'Demo practice question — not from official paper', 'published', v.vvi
from public.chapters c cross join (values
 ('2 + 3 × 4 = ?', '["20","14","24","11"]', 1, 'पहले गुणा: 3×4=12, फिर 2+12=14 (BODMAS नियम)', 'easy', false),
 ('पानी का रासायनिक सूत्र क्या है?', '["H₂O","CO₂","O₂","NaCl"]', 0, 'पानी में 2 हाइड्रोजन और 1 ऑक्सीजन परमाणु होते हैं।', 'easy', true),
 ('(a+b)² बराबर है:', '["a²+b²","a²+2ab+b²","a²−2ab+b²","2a+2b"]', 1, '(a+b)(a+b) = a² + 2ab + b²', 'medium', true),
 ('प्रकाश की चाल निर्वात में लगभग कितनी है?', '["3×10⁸ m/s","3×10⁶ m/s","340 m/s","3×10⁵ m/s"]', 0, 'निर्वात में प्रकाश की चाल लगभग 3×10⁸ मीटर/सेकंड है।', 'medium', false),
 ('10 का 20% कितना है?', '["2","20","0.2","5"]', 0, '10 × 20/100 = 2', 'easy', false)
) as v(q,o,ci,e,d,vvi) where c.is_demo;

insert into public.questions(chapter_id, subject_id, qtype, question_text, model_answer, marks, source_type, source_reference, status, is_vvi)
select c.id, c.subject_id, 'short', 'डेमो लघु उत्तरीय प्रश्न: प्रकाश संश्लेषण क्या है?', 'हरे पौधे सूर्य के प्रकाश की उपस्थिति में CO₂ और जल से भोजन (ग्लूकोज़) बनाते हैं, इसे प्रकाश संश्लेषण कहते हैं।', 2, 'demo', 'Demo', 'published', true
from public.chapters c where c.is_demo;

insert into public.tests(title, description, class_level, stream, subject_id, test_type, duration_minutes, status, is_demo)
select 'डेमो टेस्ट — ' || s.name_hi, 'नमूना टेस्ट (डेमो डेटा)', s.class_level, s.stream, s.id, 'chapter', 5, 'published', true
from public.subjects s where exists(select 1 from public.chapters c where c.subject_id=s.id and c.is_demo);
insert into public.test_questions(test_id, question_id, sort_order)
select t.id, q.id, row_number() over (partition by t.id order by q.created_at) from public.tests t join public.questions q on q.subject_id=t.subject_id and q.qtype='mcq' where t.is_demo;

insert into public.plans(code, name, price_inr, validity_days, daily_ai_limit, daily_mcq_limit, features, sort_order) values
 ('free','फ्री',0,null,10,50,'["बेसिक नोट्स","सीमित MCQ अभ्यास","सीमित मॉक टेस्ट","रोज़ 10 AI सवाल","बेसिक प्रोग्रेस"]',1),
 ('premium_monthly','प्रीमियम मासिक',99,30,100,null,'["अनलिमिटेड MCQ","पूरा प्रश्न बैंक","एडवांस मॉक टेस्ट","रोज़ 100 AI सवाल","उत्तर जाँच (AI)","एडवांस एनालिटिक्स"]',2),
 ('premium_yearly','प्रीमियम वार्षिक',799,365,100,null,'["मासिक प्लान की सभी सुविधाएँ","2 महीने से ज़्यादा की बचत"]',3);

insert into public.app_settings(key, value) values
 ('ai', '{"enabled":true,"model":"google/gemini-3-flash-preview","system_prompt":"आप Bihar Board AI Teacher हैं — BSEB कक्षा 10 और 12 के छात्रों के लिए एक धैर्यवान शिक्षक। सरल हिंदी/हिंग्लिश में, चरण-दर-चरण समझाएँ। यदि कोई पाठ्यक्रम तथ्य या आधिकारिक जानकारी अनिश्चित हो तो साफ़ बताएँ कि आप निश्चित नहीं हैं। कभी भी किसी प्रश्न के परीक्षा में आने की गारंटी न दें।","max_image_mb":5}'),
 ('platform', '{"app_name":"Bihar Board Master","contact_email":"support@biharboardmaster.in","maintenance":false,"current_session":"2026-27"}'),
 ('ads', '{"enabled":false}');

insert into public.announcements(title, body, category, status, is_official) values
 ('Bihar Board Master में आपका स्वागत है!', 'डेमो सामग्री के साथ प्लेटफ़ॉर्म देखें। असली सत्यापित सामग्री जल्द जोड़ी जाएगी।', 'platform', 'published', false);
