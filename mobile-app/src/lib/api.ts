import { supabase } from './supabase';

// Mobile AI Teacher - bearer-verified server endpoint.
// The website endpoint is POST /api/public/mobile/ai-teacher.
// It shares the website teacher handler, verifies a bearer session,
// and suppresses purchase CTAs for mobile. It must be called with a
// valid Supabase session token; unauthenticated calls are rejected (401).
//
// BLOCKED (audit §7.1): the VPS has no AI provider key (it does not
// exist and cannot be recreated there), so this endpoint
// currently fails for every mode. The app shows an honest disabled
// state (see app/ai-teacher.tsx) and NEVER fakes AI answers. This
// client is kept correct for the day a provider/key is supplied: it
// sends conversationId / chapterId / explain / image and surfaces the
// server's real 401 / 429 / 503 messages instead of inventing a reply.

export const WEBSITE_URL =
  process.env.EXPO_PUBLIC_WEBSITE_URL ?? 'https://examssaathi.com';

export type AiMessage = { role: 'user' | 'assistant'; content: string };

export type AskAiOptions = {
  mode?: 'chat' | 'evaluate' | 'mentor';
  explain?: 'simple' | 'board' | 'deep';
  conversationId?: string;
  chapterId?: string;
  image?: string;
  question?: string;
};

export class AiTeacherError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function askAiTeacher(messages: AiMessage[], opts: AskAiOptions = {}): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) {
    throw new AiTeacherError(401, 'लॉगिन ज़रूरी है — पहले लॉगिन करें।');
  }

  const res = await fetch(`${WEBSITE_URL.replace(/\/+$/, '')}/api/public/mobile/ai-teacher`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      mode: opts.mode ?? 'chat',
      explain: opts.explain,
      conversationId: opts.conversationId,
      chapterId: opts.chapterId,
      image: opts.image,
      question: opts.question,
      messages: messages.slice(-40).map((m) => ({
        role: m.role,
        content: m.content.slice(0, 4000),
      })),
    }),
  });

  if (!res.ok) {
    if (res.status === 401) {
      throw new AiTeacherError(401, 'लॉगिन ज़रूरी है — पहले लॉगिन करें।');
    }
    if (res.status === 429) {
      throw new AiTeacherError(429, 'आज की AI सीमा पूरी हो गई। कल फिर आएँ।');
    }
    if (res.status === 503) {
      throw new AiTeacherError(503, 'AI Teacher अभी बंद है।');
    }
    throw new AiTeacherError(
      res.status,
      `AI Teacher अभी उपलब्ध नहीं है (${res.status})। बाद में कोशिश करें।`,
    );
  }

  const text = await res.text();
  // The server may stream or return JSON; return the raw text and let
  // the caller display it. Do not invent an answer if the call fails.
  return text;
}

export type BoardRow = {
  code: string;
  name_en: string;
  name_hi?: string | null;
  is_active?: boolean | null;
};

export async function fetchBoards(): Promise<BoardRow[]> {
  const { data, error } = await supabase
    .from('education_boards')
    .select('code, name_en, name_hi, is_active')
    .eq('is_active', true)
    .order('name_en');
  if (error) throw error;
  return (data ?? []) as BoardRow[];
}

// Full profile select — the old version under-selected (audit §7.10) and
// profile/dashboard/mentor need xp, streak, daily goal, leaderboard
// visibility, suspension + onboarding flags too. Canonical implementation
// lives in src/lib/data.ts (getCurrentProfile); this stays as the
// by-id helper for screens that already have a user id.
export async function fetchProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select(
      'id, full_name, mobile, board_code, class_level, stream, medium, session_label, avatar_url, daily_goal_minutes, xp, current_streak, last_active_date, leaderboard_visible, is_suspended, deletion_requested_at, onboarded, created_at, updated_at',
    )
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}
