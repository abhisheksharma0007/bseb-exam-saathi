import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Profile } from "./auth";
import { academicScope } from "./academics";

export const Q_COLS = "id, chapter_id, subject_id, qtype, question_text, options, difficulty, medium, marks, source_type, source_reference, year, is_vvi, status, model_answer";

async function run<T>(p: PromiseLike<{ data: T | null; error: { message: string } | null }>): Promise<T> {
  const { data, error } = await p;
  if (error) throw new Error(error.message);
  return data as T;
}

export const subjectsQuery = (p: Profile | null) => queryOptions({
  queryKey: ["subjects", academicScope(p).board, p?.class_level, p?.stream],
  enabled: !!p?.class_level,
  queryFn: () => {
    if (!p?.class_level) throw new Error("कक्षा चुनें");
    let q = supabase.from("subjects").select("*").eq("board_code", academicScope(p).board).eq("class_level", p.class_level).eq("is_active", true).order("sort_order");
    q = p.class_level === 12 ? q.eq("stream", p.stream ?? "science") : q.is("stream", null);
    return run(q);
  },
});

export const chaptersQuery = (subjectId: string) => queryOptions({
  queryKey: ["chapters", subjectId],
  queryFn: () => run(supabase.from("chapters").select("*").eq("subject_id", subjectId).eq("status", "published").order("sort_order")),
});

export const myProgressQuery = (uid?: string) => queryOptions({
  queryKey: ["progress", uid],
  enabled: !!uid,
  queryFn: async () => {
    if (!uid) throw new Error("लॉगिन करें");
    const [cp, pa] = await Promise.all([
      run(supabase.from("chapter_progress").select("*, chapters(id,title_hi,subject_id)").eq("user_id", uid).order("last_studied_at", { ascending: false })),
      run(supabase.from("practice_answers").select("is_correct, chapter_id, subject_id, created_at").eq("user_id", uid).order("created_at", { ascending: false }).limit(1000)),
    ]);
    return { chapters: cp, answers: pa };
  },
});

export type QuestionRow = {
  id: string; chapter_id: string | null; subject_id: string; qtype: string; question_text: string; options: unknown;
  difficulty: string; medium: string; marks: number; source_type: string; source_reference: string | null; year: number | null;
  is_vvi: boolean; status: string; model_answer: string | null;
};
