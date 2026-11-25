import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const boardsQuery = queryOptions({
  queryKey: ["education-boards"],
  staleTime: 60_000,
  queryFn: async () => {
    const { data, error } = await supabase.from("education_boards").select("*").eq("is_active", true).order("sort_order").order("name_en");
    if (error) throw error;
    return data;
  },
});

export type AcademicPrefs = { board_code: string; class_level: string; stream: string; medium: string; session_label: string };

export function academicPrefsError(v: AcademicPrefs) {
  if (!/^[A-Z][A-Z0-9_]{1,19}$/.test(v.board_code)) return "बोर्ड चुनें";
  if (!["10", "12"].includes(v.class_level)) return "कक्षा 10 या 12 चुनें";
  if (v.class_level === "12" && !["science", "arts", "commerce"].includes(v.stream)) return "स्ट्रीम चुनें";
  if (!["hindi", "english"].includes(v.medium)) return "माध्यम चुनें";
  if (!/^20\d{2}-\d{2}$/.test(v.session_label)) return "सत्र चुनें";
  return null;
}

export function academicScope(p: { board_code?: string; class_level?: number | null; stream?: string | null } | null) {
  return { board: p?.board_code ?? "BSEB", classLevel: p?.class_level ?? null, stream: p?.class_level === 12 ? p.stream ?? "science" : null };
}