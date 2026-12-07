// Real Supabase data layer — the same tables, columns, RPCs and scoping
// rules the website uses (audit §3–§5). No mock/demo data is ever
// invented here: every function reads the live VPS Supabase backend at
// https://examssaathi.com/supabase via the gateway.
//
// Rules enforced here:
// - Content is always scoped by the student's profiles.board_code /
//   class_level / stream / medium (class 10 -> stream IS NULL).
// - Only status='published' rows are visible to students.
// - questions are selected with Q_COLS only — correct_index and
//   explanation are NEVER selected client-side. Scoring is server-side
//   via the check_answer / submit_test RPCs.
import { supabase } from './supabase';

// Columns students are allowed to SELECT on questions (website
// src/lib/queries.ts Q_COLS). correct_index / explanation excluded.
export const Q_COLS =
  'id, chapter_id, subject_id, topic_id, qtype, question_text, options, difficulty, medium, marks, source_type, source_reference, year, is_vvi, status, model_answer';

export type ProfileFull = {
  id: string;
  full_name: string | null;
  mobile: string | null;
  board_code: string | null;
  class_level: number | null;
  stream: string | null;
  medium: string | null;
  session_label: string | null;
  avatar_url: string | null;
  daily_goal_minutes: number | null;
  xp: number | null;
  current_streak: number | null;
  last_active_date: string | null;
  leaderboard_visible: boolean | null;
  is_suspended: boolean | null;
  deletion_requested_at: string | null;
  onboarded: boolean | null;
  created_at: string | null;
  updated_at: string | null;
};

export type SubjectRow = {
  id: string;
  board_code: string;
  class_level: number;
  stream: string | null;
  name_hi: string;
  name_en: string;
  icon: string | null;
  sort_order: number | null;
  curriculum_url: string | null;
};

export type ChapterRow = {
  id: string;
  subject_id: string;
  title_hi: string;
  title_en: string | null;
  overview: string | null;
  objectives: string | null;
  estimated_minutes: number | null;
  sort_order: number | null;
  status: string;
  source_reference: string | null;
  is_demo: boolean | null;
};

export type NoteRow = {
  id: string;
  chapter_id: string;
  kind: string;
  medium: string | null;
  title: string | null;
  body: string | null;
  pdf_url: string | null;
  status: string;
  source_reference: string | null;
  is_demo: boolean | null;
};

export type FlashcardRow = { id: string; chapter_id: string; front: string; back: string };

export type QuestionRow = {
  id: string;
  chapter_id: string | null;
  subject_id: string;
  topic_id: string | null;
  qtype: string;
  question_text: string;
  options: unknown;
  difficulty: string;
  medium: string;
  marks: number;
  source_type: string;
  source_reference: string | null;
  year: number | null;
  is_vvi: boolean;
  status: string;
  model_answer: string | null;
};

export type TestRow = {
  id: string;
  title: string;
  description: string | null;
  board_code: string;
  class_level: number;
  stream: string | null;
  subject_id: string | null;
  test_type: string;
  duration_minutes: number;
  marks_per_question: number;
  negative_marks: number;
  max_attempts: number;
  starts_at: string | null;
  status: string;
  is_demo: boolean | null;
};

export type MistakeRow = {
  id: string;
  user_id: string;
  question_id: string;
  chapter_id: string | null;
  subject_id: string | null;
  error_type: string | null;
  wrong_count: number | null;
  last_wrong_at: string | null;
  resolved: boolean | null;
  note: string | null;
};

export type AnnouncementRow = {
  id: string;
  title: string;
  body: string;
  category: string | null;
  target_class: number | null;
  target_stream: string | null;
  target_medium: string | null;
  source_url: string | null;
  is_official: boolean | null;
  publish_at: string | null;
  created_at: string | null;
};

export type PlanRow = {
  id: string;
  code: string;
  name: string;
  price_inr: number;
  validity_days: number | null;
  daily_ai_limit: number | null;
  daily_mcq_limit: number | null;
  features: unknown;
  is_active: boolean | null;
  sort_order: number | null;
};

export type ResourceRow = {
  id: string;
  board_code: string;
  class_level: number;
  subject_name: string | null;
  title: string;
  kind: string;
  session_label: string | null;
  medium: string | null;
  url: string;
  source_url: string | null;
  publisher: string | null;
  is_official: boolean | null;
  verified_on: string | null;
};

export type TicketRow = {
  id: string;
  user_id: string;
  category: string;
  subject: string;
  message: string;
  status: string;
  admin_reply: string | null;
  created_at: string | null;
  updated_at: string | null;
};

export type StudyTaskRow = {
  id: string;
  user_id: string;
  title: string;
  chapter_id: string | null;
  due_date: string | null;
  done: boolean | null;
  created_at: string | null;
};

function throwIf(error: { message: string } | null): void {
  if (error) throw new Error(error.message);
}

export async function getCurrentUserId(): Promise<string | null> {
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

// Full profile select — the old fetchProfile under-selected (audit §7.10).
export async function getCurrentProfile(): Promise<ProfileFull | null> {
  const uid = await getCurrentUserId();
  if (!uid) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select(
      'id, full_name, mobile, board_code, class_level, stream, medium, session_label, avatar_url, daily_goal_minutes, xp, current_streak, last_active_date, leaderboard_visible, is_suspended, deletion_requested_at, onboarded, created_at, updated_at',
    )
    .eq('id', uid)
    .maybeSingle();
  throwIf(error);
  return (data ?? null) as ProfileFull | null;
}

export async function updateProfile(uid: string, patch: Record<string, unknown>): Promise<void> {
  const { error } = await supabase.from('profiles').update(patch).eq('id', uid);
  throwIf(error);
}

export async function fetchSessions(): Promise<string[]> {
  const { data, error } = await supabase
    .from('academic_sessions')
    .select('label')
    .order('label', { ascending: false });
  throwIf(error);
  const labels = (data ?? []).map((r: { label: string }) => r.label).filter(Boolean);
  return labels.length ? labels : ['2026-27', '2025-26'];
}

// ---- Subjects / chapters / notes / flashcards (board-scoped) ----

export async function fetchSubjects(p: ProfileFull): Promise<SubjectRow[]> {
  if (!p.class_level || !p.board_code) return [];
  let q = supabase
    .from('subjects')
    .select('id, board_code, class_level, stream, name_hi, name_en, icon, sort_order, curriculum_url')
    .eq('board_code', p.board_code)
    .eq('class_level', p.class_level)
    .eq('is_active', true)
    .order('sort_order');
  q = p.class_level === 12 ? q.eq('stream', p.stream ?? 'science') : q.is('stream', null);
  const { data, error } = await q;
  throwIf(error);
  return (data ?? []) as SubjectRow[];
}

export async function fetchSubject(id: string): Promise<SubjectRow | null> {
  const { data, error } = await supabase
    .from('subjects')
    .select('id, board_code, class_level, stream, name_hi, name_en, icon, sort_order, curriculum_url')
    .eq('id', id)
    .maybeSingle();
  throwIf(error);
  return (data ?? null) as SubjectRow | null;
}

export async function fetchChapters(subjectId: string): Promise<ChapterRow[]> {
  const { data, error } = await supabase
    .from('chapters')
    .select('*')
    .eq('subject_id', subjectId)
    .eq('status', 'published')
    .order('sort_order');
  throwIf(error);
  return (data ?? []) as ChapterRow[];
}

export async function fetchChapter(id: string): Promise<ChapterRow | null> {
  const { data, error } = await supabase
    .from('chapters')
    .select('*')
    .eq('id', id)
    .eq('status', 'published')
    .maybeSingle();
  throwIf(error);
  return (data ?? null) as ChapterRow | null;
}

export async function fetchNotes(chapterId: string): Promise<NoteRow[]> {
  const { data, error } = await supabase
    .from('notes')
    .select('id, chapter_id, kind, medium, title, body, pdf_url, status, source_reference, is_demo')
    .eq('chapter_id', chapterId)
    .eq('status', 'published')
    .order('kind');
  throwIf(error);
  return (data ?? []) as NoteRow[];
}

export async function fetchFlashcards(chapterId: string): Promise<FlashcardRow[]> {
  const { data, error } = await supabase
    .from('flashcards')
    .select('id, chapter_id, front, back')
    .eq('chapter_id', chapterId)
    .eq('status', 'published');
  throwIf(error);
  return (data ?? []) as FlashcardRow[];
}

export async function fetchChapterProgress(uid: string): Promise<Record<string, { completed: boolean; last_studied_at: string | null }>> {
  const { data, error } = await supabase
    .from('chapter_progress')
    .select('chapter_id, completed, last_studied_at')
    .eq('user_id', uid);
  throwIf(error);
  const map: Record<string, { completed: boolean; last_studied_at: string | null }> = {};
  for (const r of data ?? []) {
    map[(r as { chapter_id: string }).chapter_id] = {
      completed: !!(r as { completed: boolean }).completed,
      last_studied_at: (r as { last_studied_at: string | null }).last_studied_at ?? null,
    };
  }
  return map;
}

export async function markChapterViewed(uid: string, chapterId: string): Promise<void> {
  const { error } = await supabase.from('chapter_progress').upsert(
    { user_id: uid, chapter_id: chapterId, last_studied_at: new Date().toISOString() },
    { onConflict: 'user_id,chapter_id' },
  );
  throwIf(error);
}

export async function setChapterCompleted(uid: string, chapterId: string, completed: boolean): Promise<void> {
  const { error } = await supabase.from('chapter_progress').upsert(
    { user_id: uid, chapter_id: chapterId, completed, last_studied_at: new Date().toISOString() },
    { onConflict: 'user_id,chapter_id' },
  );
  throwIf(error);
}

// ---- Questions (Q_COLS only — never correct_index / explanation) ----

export type QuestionFilter = {
  subjectIds?: string[];
  chapterId?: string;
  qtype?: string;
  sourceTypes?: string[];
  isVvi?: boolean;
  difficulty?: string;
  search?: string;
  limit?: number;
};

export async function fetchQuestions(f: QuestionFilter): Promise<QuestionRow[]> {
  let q = supabase
    .from('questions')
    .select(Q_COLS)
    .eq('status', 'published')
    .is('deleted_at', null);
  if (f.subjectIds?.length) q = q.in('subject_id', f.subjectIds);
  if (f.chapterId) q = q.eq('chapter_id', f.chapterId);
  if (f.qtype) q = q.eq('qtype', f.qtype);
  if (f.sourceTypes?.length) q = q.in('source_type', f.sourceTypes);
  if (f.isVvi) q = q.eq('is_vvi', true);
  if (f.difficulty) q = q.eq('difficulty', f.difficulty);
  if (f.search) q = q.ilike('question_text', `%${f.search}%`);
  q = q.order('created_at', { ascending: false }).limit(f.limit ?? 50);
  const { data, error } = await q;
  throwIf(error);
  return (data ?? []) as QuestionRow[];
}

export async function fetchQuestionsByIds(ids: string[]): Promise<QuestionRow[]> {
  if (!ids.length) return [];
  const { data, error } = await supabase.from('questions').select(Q_COLS).in('id', ids);
  throwIf(error);
  const byId = new Map(((data ?? []) as QuestionRow[]).map((r) => [r.id, r]));
  return ids.map((id) => byId.get(id)).filter((r): r is QuestionRow => !!r);
}

// Server-side scoring. The response carries the verdict + explanation
// AFTER answering — never before.
export async function checkAnswer(
  questionId: string,
  selected: number,
): Promise<{ correct: boolean; correct_index: number; explanation: string | null }> {
  const { data, error } = await supabase.rpc('check_answer', {
    _question_id: questionId,
    _selected: selected,
  });
  throwIf(error);
  return data as { correct: boolean; correct_index: number; explanation: string | null };
}

export async function fetchBookmarkedIds(uid: string): Promise<string[]> {
  const { data, error } = await supabase.from('bookmarks').select('question_id').eq('user_id', uid);
  throwIf(error);
  return (data ?? []).map((r: { question_id: string }) => r.question_id);
}

export async function setBookmark(uid: string, questionId: string, on: boolean): Promise<void> {
  if (on) {
    const { error } = await supabase
      .from('bookmarks')
      .upsert({ user_id: uid, question_id: questionId }, { onConflict: 'user_id,question_id' });
    throwIf(error);
  } else {
    const { error } = await supabase
      .from('bookmarks')
      .delete()
      .eq('user_id', uid)
      .eq('question_id', questionId);
    throwIf(error);
  }
}

export async function reportQuestion(uid: string, questionId: string, reason: string): Promise<void> {
  const { error } = await supabase
    .from('question_reports')
    .insert({ user_id: uid, question_id: questionId, reason });
  throwIf(error);
}

export async function reportContent(
  uid: string,
  contentType: 'ai' | 'note',
  contentId: string,
  excerpt: string,
  reason: string,
): Promise<void> {
  const { error } = await supabase.from('content_reports').insert({
    user_id: uid,
    content_type: contentType,
    content_id: contentId,
    excerpt: excerpt.slice(0, 12000),
    reason,
  });
  throwIf(error);
}

// ---- Practice aggregates / RPCs ----

export async function fetchPracticeAnswers(uid: string, limit = 1000): Promise<
  { is_correct: boolean; chapter_id: string | null; subject_id: string | null; created_at: string }[]
> {
  const { data, error } = await supabase
    .from('practice_answers')
    .select('is_correct, chapter_id, subject_id, created_at')
    .eq('user_id', uid)
    .order('created_at', { ascending: false })
    .limit(limit);
  throwIf(error);
  return (data ?? []) as { is_correct: boolean; chapter_id: string | null; subject_id: string | null; created_at: string }[];
}

export async function fetchWrongQuestionIds(uid: string, limit = 200): Promise<string[]> {
  const { data, error } = await supabase
    .from('practice_answers')
    .select('question_id, is_correct, created_at')
    .eq('user_id', uid)
    .eq('is_correct', false)
    .order('created_at', { ascending: false })
    .limit(limit);
  throwIf(error);
  const seen = new Set<string>();
  const ids: string[] = [];
  for (const r of (data ?? []) as { question_id: string }[]) {
    if (!seen.has(r.question_id)) {
      seen.add(r.question_id);
      ids.push(r.question_id);
    }
  }
  return ids;
}

export async function chapterMastery(): Promise<
  { chapter_id: string; subject_id: string; answered: number; correct: number; mastery: number | null }[]
> {
  const { data, error } = await supabase.rpc('chapter_mastery');
  throwIf(error);
  return (data ?? []) as { chapter_id: string; subject_id: string; answered: number; correct: number; mastery: number | null }[];
}

export async function fetchReadiness(): Promise<{
  overall: number | null;
  coverage_weight: number | null;
  mastery: number | null;
  accuracy: number | null;
  tests: unknown;
  consistency: number | null;
  revision: number | null;
  revision_due: number | null;
  chapters_total: number | null;
} | null> {
  const { data, error } = await supabase.rpc('readiness');
  throwIf(error);
  return (data ?? null) as {
    overall: number | null;
    coverage_weight: number | null;
    mastery: number | null;
    accuracy: number | null;
    tests: unknown;
    consistency: number | null;
    revision: number | null;
    revision_due: number | null;
    chapters_total: number | null;
  } | null;
}

export async function adaptiveQuestions(
  subjectIds: string[],
  chapterId: string | null,
  n = 10,
): Promise<{ id: string; reason: string }[]> {
  const { data, error } = await supabase.rpc('adaptive_questions', {
    _subject_ids: subjectIds,
    _chapter_id: chapterId,
    _n: n,
  });
  throwIf(error);
  return (data ?? []) as { id: string; reason: string }[];
}

// ---- Mock tests ----

export async function fetchTests(p: ProfileFull): Promise<TestRow[]> {
  if (!p.class_level || !p.board_code) return [];
  let q = supabase
    .from('tests')
    .select('*')
    .eq('board_code', p.board_code)
    .eq('class_level', p.class_level)
    .eq('status', 'published')
    .order('created_at', { ascending: false });
  q = p.class_level === 12 ? q.eq('stream', p.stream ?? 'science') : q.is('stream', null);
  const { data, error } = await q;
  throwIf(error);
  return (data ?? []) as TestRow[];
}

export async function fetchChapterTests(chapterId: string): Promise<TestRow[]> {
  // Chapter tests have no chapter_id column on tests; the website links
  // them via test_type='chapter' + subject of the chapter. Fetch the
  // chapter's subject tests of type chapter.
  const ch = await fetchChapter(chapterId);
  if (!ch) return [];
  const { data, error } = await supabase
    .from('tests')
    .select('*')
    .eq('subject_id', ch.subject_id)
    .eq('test_type', 'chapter')
    .eq('status', 'published')
    .order('created_at', { ascending: false });
  throwIf(error);
  return (data ?? []) as TestRow[];
}

export async function fetchTest(id: string): Promise<TestRow | null> {
  const { data, error } = await supabase.from('tests').select('*').eq('id', id).maybeSingle();
  throwIf(error);
  return (data ?? null) as TestRow | null;
}

export async function fetchTestQuestionCount(testId: string): Promise<number> {
  const { count, error } = await supabase
    .from('test_questions')
    .select('question_id', { count: 'exact', head: true })
    .eq('test_id', testId);
  throwIf(error);
  return count ?? 0;
}

// Test runner questions: id / text / options only — never correct answers.
export async function fetchTestQuestions(testId: string): Promise<
  { id: string; question_text: string; options: unknown; chapter_id: string | null }[]
> {
  const { data, error } = await supabase
    .from('test_questions')
    .select('sort_order, questions(id, question_text, options, chapter_id)')
    .eq('test_id', testId)
    .order('sort_order');
  throwIf(error);
  return ((data ?? []) as unknown as { questions: { id: string; question_text: string; options: unknown; chapter_id: string | null } | null }[])
    .map((r) => r.questions)
    .filter((q): q is { id: string; question_text: string; options: unknown; chapter_id: string | null } => !!q);
}

export async function startTest(testId: string): Promise<string> {
  const { data, error } = await supabase.rpc('start_test', { _test_id: testId });
  throwIf(error);
  return String(data);
}

export async function submitTest(
  attemptId: string,
  answers: Record<string, number>,
): Promise<{ score: number; correct: number; incorrect: number; unattempted: number; total: number }> {
  const { data, error } = await supabase.rpc('submit_test', {
    _attempt_id: attemptId,
    _answers: answers,
  });
  throwIf(error);
  return data as { score: number; correct: number; incorrect: number; unattempted: number; total: number };
}

export async function attemptReview(attemptId: string): Promise<
  { question_id: string; question_text: string; options: unknown; selected_index: number | null; correct_index: number; explanation: string | null; chapter_id: string | null }[]
> {
  const { data, error } = await supabase.rpc('attempt_review', { _attempt_id: attemptId });
  throwIf(error);
  return (data ?? []) as { question_id: string; question_text: string; options: unknown; selected_index: number | null; correct_index: number; explanation: string | null; chapter_id: string | null }[];
}

export async function fetchMyAttempts(uid: string, limit = 10): Promise<
  { id: string; test_id: string; started_at: string; submitted_at: string | null; score: number | null; correct: number | null; incorrect: number | null; unattempted: number | null; total: number | null; tests: { title: string } | null }[]
> {
  const { data, error } = await supabase
    .from('test_attempts')
    .select('id, test_id, started_at, submitted_at, score, correct, incorrect, unattempted, total, tests(title)')
    .eq('user_id', uid)
    .not('submitted_at', 'is', null)
    .order('submitted_at', { ascending: false })
    .limit(limit);
  throwIf(error);
  return (data ?? []) as unknown as { id: string; test_id: string; started_at: string; submitted_at: string | null; score: number | null; correct: number | null; incorrect: number | null; unattempted: number | null; total: number | null; tests: { title: string } | null }[];
}

export async function fetchAttempt(id: string): Promise<{
  id: string;
  test_id: string;
  started_at: string;
  submitted_at: string | null;
  score: number | null;
  correct: number | null;
  incorrect: number | null;
  unattempted: number | null;
  total: number | null;
  tests: { title: string; duration_minutes: number } | null;
} | null> {
  const { data, error } = await supabase
    .from('test_attempts')
    .select('id, test_id, started_at, submitted_at, score, correct, incorrect, unattempted, total, tests(title, duration_minutes)')
    .eq('id', id)
    .maybeSingle();
  throwIf(error);
  return (data ?? null) as {
    id: string;
    test_id: string;
    started_at: string;
    submitted_at: string | null;
    score: number | null;
    correct: number | null;
    incorrect: number | null;
    unattempted: number | null;
    total: number | null;
    tests: { title: string; duration_minutes: number } | null;
  } | null;
}

// ---- Mistakes / revision ----

export async function fetchMistakes(uid: string, resolved: boolean | null): Promise<MistakeRow[]> {
  let q = supabase
    .from('mistakes')
    .select('id, user_id, question_id, chapter_id, subject_id, error_type, wrong_count, last_wrong_at, resolved, note')
    .eq('user_id', uid)
    .order('last_wrong_at', { ascending: false })
    .limit(300);
  if (resolved !== null) q = q.eq('resolved', resolved);
  const { data, error } = await q;
  throwIf(error);
  return (data ?? []) as MistakeRow[];
}

// Students may only edit error_type / note on mistakes (trigger
// protect_mistake blocks the rest) — see audit §5.5.
export async function updateMistake(id: string, patch: { error_type?: string | null; note?: string | null }): Promise<void> {
  const { error } = await supabase.from('mistakes').update(patch).eq('id', id);
  throwIf(error);
}

export async function fetchRevisionItems(uid: string): Promise<
  { user_id: string; question_id: string; chapter_id: string | null; stage: number; due_at: string | null; last_reviewed_at: string | null }[]
> {
  const { data, error } = await supabase
    .from('revision_items')
    .select('user_id, question_id, chapter_id, stage, due_at, last_reviewed_at')
    .eq('user_id', uid)
    .order('due_at', { ascending: true })
    .limit(500);
  throwIf(error);
  return (data ?? []) as { user_id: string; question_id: string; chapter_id: string | null; stage: number; due_at: string | null; last_reviewed_at: string | null }[];
}

// ---- Leaderboard / announcements / resources / plans ----

export async function fetchLeaderboard(classLevel: number | null): Promise<
  { rank: number; display_name: string; xp: number; streak: number }[]
> {
  const { data, error } = await supabase.rpc('leaderboard', { _class: classLevel });
  throwIf(error);
  return (data ?? []) as { rank: number; display_name: string; xp: number; streak: number }[];
}

export async function fetchAnnouncements(p: ProfileFull | null, limit = 50): Promise<AnnouncementRow[]> {
  let q = supabase
    .from('announcements')
    .select('id, title, body, category, target_class, target_stream, target_medium, source_url, is_official, publish_at, created_at')
    .eq('status', 'published')
    .order('publish_at', { ascending: false })
    .limit(limit);
  if (p?.class_level) q = q.or(`target_class.is.null,target_class.eq.${p.class_level}`);
  const { data, error } = await q;
  throwIf(error);
  return (data ?? []) as AnnouncementRow[];
}

export async function fetchAnnouncementReads(uid: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('announcement_reads')
    .select('announcement_id')
    .eq('user_id', uid);
  throwIf(error);
  return (data ?? []).map((r: { announcement_id: string }) => r.announcement_id);
}

export async function markAnnouncementRead(uid: string, announcementId: string): Promise<void> {
  const { error } = await supabase
    .from('announcement_reads')
    .upsert({ user_id: uid, announcement_id: announcementId, read_at: new Date().toISOString() }, { onConflict: 'user_id,announcement_id' });
  throwIf(error);
}

export async function fetchResources(p: ProfileFull | null, kind?: string | null): Promise<ResourceRow[]> {
  let q = supabase
    .from('academic_resources')
    .select('id, board_code, class_level, subject_name, title, kind, session_label, medium, url, source_url, publisher, is_official, verified_on')
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .limit(100);
  if (p?.board_code) q = q.eq('board_code', p.board_code);
  if (p?.class_level) q = q.eq('class_level', p.class_level);
  if (kind) q = q.eq('kind', kind);
  const { data, error } = await q;
  throwIf(error);
  return (data ?? []) as ResourceRow[];
}

export async function fetchPlans(): Promise<PlanRow[]> {
  const { data, error } = await supabase
    .from('plans')
    .select('id, code, name, price_inr, validity_days, daily_ai_limit, daily_mcq_limit, features, is_active, sort_order')
    .eq('is_active', true)
    .order('sort_order');
  throwIf(error);
  return (data ?? []) as PlanRow[];
}

export async function fetchMySubscription(uid: string): Promise<{ plan_id: string; status: string; starts_at: string | null; ends_at: string | null; plans: { code: string; name: string } | null } | null> {
  const { data, error } = await supabase
    .from('subscriptions')
    .select('plan_id, status, starts_at, ends_at, plans(code, name)')
    .eq('user_id', uid)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  throwIf(error);
  return (data ?? null) as { plan_id: string; status: string; starts_at: string | null; ends_at: string | null; plans: { code: string; name: string } | null } | null;
}

// ---- Support tickets ----

export async function fetchSupportTickets(uid: string): Promise<TicketRow[]> {
  const { data, error } = await supabase
    .from('support_tickets')
    .select('id, user_id, category, subject, message, status, admin_reply, created_at, updated_at')
    .eq('user_id', uid)
    .order('created_at', { ascending: false });
  throwIf(error);
  return (data ?? []) as TicketRow[];
}

export async function createSupportTicket(uid: string, category: string, subject: string, message: string): Promise<void> {
  const { error } = await supabase
    .from('support_tickets')
    .insert({ user_id: uid, category, subject, message });
  throwIf(error);
}

export async function reopenTicket(id: string): Promise<void> {
  const { error } = await supabase.from('support_tickets').update({ status: 'reopened' }).eq('id', id);
  throwIf(error);
}

// ---- Study planner ----

export async function fetchStudyTasks(uid: string): Promise<StudyTaskRow[]> {
  const { data, error } = await supabase
    .from('study_tasks')
    .select('id, user_id, title, chapter_id, due_date, done, created_at')
    .eq('user_id', uid)
    .order('due_date', { ascending: true })
    .limit(200);
  throwIf(error);
  return (data ?? []) as StudyTaskRow[];
}

export async function createStudyTask(uid: string, title: string, dueDate: string): Promise<void> {
  const { error } = await supabase.from('study_tasks').insert({ user_id: uid, title, due_date: dueDate });
  throwIf(error);
}

export async function setStudyTaskDone(id: string, done: boolean): Promise<void> {
  const { error } = await supabase.from('study_tasks').update({ done }).eq('id', id);
  throwIf(error);
}

export async function deleteStudyTask(id: string): Promise<void> {
  const { error } = await supabase.from('study_tasks').delete().eq('id', id);
  throwIf(error);
}

// ---- Account deletion ----

export async function requestAccountDeletion(): Promise<string> {
  const { data, error } = await supabase.rpc('request_account_deletion');
  throwIf(error);
  return String(data);
}

export async function fetchDeletionRequest(uid: string): Promise<{ id: string; status: string; created_at: string | null } | null> {
  const { data, error } = await supabase
    .from('account_deletion_requests')
    .select('id, status, created_at')
    .eq('user_id', uid)
    .maybeSingle();
  throwIf(error);
  return (data ?? null) as { id: string; status: string; created_at: string | null } | null;
}

// ---- AI Teacher history (read-only; the AI endpoint itself is blocked,
// see src/lib/api.ts — history is only shown, never faked) ----

export async function fetchAiConversations(uid: string): Promise<{ id: string; title: string | null; created_at: string | null }[]> {
  const { data, error } = await supabase
    .from('ai_conversations')
    .select('id, title, created_at')
    .eq('user_id', uid)
    .order('created_at', { ascending: false })
    .limit(20);
  throwIf(error);
  return (data ?? []) as { id: string; title: string | null; created_at: string | null }[];
}

export async function fetchAiMessages(conversationId: string): Promise<{ id: string; role: string; content: string; created_at: string | null }[]> {
  const { data, error } = await supabase
    .from('ai_messages')
    .select('id, role, content, created_at')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true })
    .limit(100);
  throwIf(error);
  return (data ?? []) as { id: string; role: string; content: string; created_at: string | null }[];
}

// ---- Helpers ----

// Deterministic per-day shuffle (daily challenge): same order all day,
// different order tomorrow. No server state needed.
export function seededShuffle<T>(items: T[], seedText: string): T[] {
  let h = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    h ^= seedText.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const arr = [...items];
  let s = h >>> 0;
  const next = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function optionsOf(q: QuestionRow): string[] {
  return Array.isArray(q.options) ? (q.options as string[]) : [];
}

export function todayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function formatDateHi(iso: string | null | undefined): string {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString('hi-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return iso;
  }
}
