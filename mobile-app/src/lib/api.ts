import { supabase } from './supabase';

// Mobile AI Teacher - bearer-verified server endpoint.
// The website endpoint is POST /api/public/mobile/ai-teacher.
// It shares the website teacher handler, verifies a bearer session,
// and suppresses purchase CTAs for mobile. It must be called with a
// valid Supabase session token; unauthenticated calls are rejected (401).
// The published website URL must be live for this to work - a localhost
// URL will not work in a release build, and the endpoint returned 404
// on the published site before the website changes were published,
// so publish the website first and verify the endpoint before release.

const WEBSITE_URL =
  process.env.EXPO_PUBLIC_WEBSITE_URL ?? 'https://bseb-exam-saathi.lovable.app';

export type AiMessage = { role: 'user' | 'assistant'; content: string };

export async function askAiTeacher(messages: AiMessage[]): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) {
    throw new Error('Pehle login karo. AI Teacher ke liye session chahiye.');
  }

  const res = await fetch(`${WEBSITE_URL.replace(/\/+$/, '')}/api/public/mobile/ai-teacher`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      mode: 'chat',
      messages: messages.slice(-40).map((m) => ({
        role: m.role,
        content: m.content.slice(0, 4000),
      })),
    }),
  });

  if (!res.ok) {
    throw new Error(`AI Teacher abhi uplabdh nahi hai (${res.status}). Baad me koshish karo.`);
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

export async function fetchProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, board_code, class_level, stream, medium, session_label')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}
