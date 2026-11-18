import { supabase } from "@/integrations/supabase/client";
import { Q_COLS, type QuestionRow } from "./queries";

export const ERROR_TYPES = [
  ["concept", "अवधारणा की गलती"], ["calculation", "गणना की गलती"], ["memory", "याद नहीं रहा"],
  ["misread", "प्रश्न गलत पढ़ा"], ["formula", "गलत सूत्र"], ["incomplete", "अधूरा उत्तर"],
] as const;
export const errorLabel = (k: string | null) => ERROR_TYPES.find((e) => e[0] === k)?.[1] ?? "प्रकार नहीं चुना";

export async function questionsByIds(ids: string[]): Promise<QuestionRow[]> {
  if (ids.length === 0) return [];
  const { data, error } = await supabase.from("questions").select(Q_COLS).in("id", ids);
  if (error) throw new Error(error.message);
  const m = new Map((data as unknown as QuestionRow[]).map((q) => [q.id, q]));
  return ids.map((i) => m.get(i)).filter(Boolean) as QuestionRow[];
}

export type Readiness = { overall: number | null; coverage_weight: number; mastery: number | null; accuracy: number | null; tests: number | null; consistency: number | null; revision: number | null; revision_due: number; chapters_total: number };

export const tone = (v: number | null | undefined) => v == null ? "bg-muted" : v >= 70 ? "bg-leaf" : v >= 45 ? "bg-saffron" : "bg-destructive";
