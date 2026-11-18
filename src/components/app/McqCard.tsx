import { useState } from "react";
import { Bookmark, BookmarkCheck, Check, Flag, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { SourceBadge } from "./ui";
import type { QuestionRow } from "@/lib/queries";

export function McqCard({ q, index, bookmarked, onAnswered }: { q: QuestionRow; index?: number; bookmarked?: boolean; onAnswered?: (correct: boolean) => void }) {
  const { user } = useAuth();
  const opts = (q.options as string[]) ?? [];
  const [sel, setSel] = useState<number | null>(null);
  const [res, setRes] = useState<{ correct: boolean; correct_index: number; explanation: string | null } | null>(null);
  const [bm, setBm] = useState(!!bookmarked);
  const [busy, setBusy] = useState(false);

  async function answer(i: number) {
    if (res || busy) return;
    setSel(i); setBusy(true);
    const { data, error } = await supabase.rpc("check_answer", { _question_id: q.id, _selected: i });
    setBusy(false);
    if (error) { setSel(null); return toast.error("उत्तर जाँच नहीं हुई, फिर कोशिश करें"); }
    const r = data as { correct: boolean; correct_index: number; explanation: string | null };
    setRes(r); onAnswered?.(r.correct);
  }
  async function toggleBm() {
    if (bm) await supabase.from("bookmarks").delete().eq("user_id", user!.id).eq("question_id", q.id);
    else await supabase.from("bookmarks").insert({ user_id: user!.id, question_id: q.id });
    setBm(!bm);
  }
  async function report() {
    const reason = window.prompt("इस प्रश्न में क्या गलत है?");
    if (!reason?.trim()) return;
    const { error } = await supabase.from("question_reports").insert({ user_id: user!.id, question_id: q.id, reason: reason.trim() });
    error ? toast.error(error.message) : toast.success("रिपोर्ट भेज दी गई, धन्यवाद!");
  }

  return (
    <div className="rounded-2xl border bg-card p-4 shadow-card md:p-5">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        {index != null && <span className="text-xs font-bold text-muted-foreground">Q{index + 1}</span>}
        <SourceBadge type={q.source_type} year={q.year} reference={q.source_reference} />
        <span className="text-[11px] text-muted-foreground">{q.difficulty === "easy" ? "आसान" : q.difficulty === "hard" ? "कठिन" : "मध्यम"}</span>
        <div className="ml-auto flex gap-1">
          <button onClick={toggleBm} aria-label="बुकमार्क" className="rounded-lg p-1.5 hover:bg-muted">{bm ? <BookmarkCheck className="h-4 w-4 text-saffron" /> : <Bookmark className="h-4 w-4" />}</button>
          <button onClick={report} aria-label="रिपोर्ट करें" className="rounded-lg p-1.5 hover:bg-muted"><Flag className="h-4 w-4" /></button>
        </div>
      </div>
      <p className="font-semibold leading-relaxed">{q.question_text}</p>
      <div className="mt-3 grid gap-2">
        {opts.map((o, i) => {
          const isCorrect = res && i === res.correct_index;
          const isWrong = res && sel === i && !res.correct;
          return (
            <button key={i} disabled={!!res || busy} onClick={() => answer(i)}
              className={`flex items-center gap-3 rounded-xl border px-3 py-3 text-left text-sm transition ${isCorrect ? "border-leaf bg-leaf-soft" : isWrong ? "border-destructive bg-destructive/10" : sel === i ? "border-primary bg-primary-soft" : "hover:border-primary/50"}`}>
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-muted text-xs font-bold">{isCorrect ? <Check className="h-4 w-4 text-leaf" /> : isWrong ? <X className="h-4 w-4 text-destructive" /> : "ABCD"[i]}</span>
              {o}
            </button>
          );
        })}
      </div>
      {res && (
        <div className={`mt-3 rounded-xl p-3 text-sm ${res.correct ? "bg-leaf-soft" : "bg-saffron-soft"}`}>
          <p className="font-bold">{res.correct ? "सही उत्तर! 🎉" : `सही उत्तर: ${"ABCD"[res.correct_index]}`}</p>
          {res.explanation && <p className="mt-1">{res.explanation}</p>}
        </div>
      )}
    </div>
  );
}

export function retryButton(onClick: () => void) { return <Button variant="outline" onClick={onClick}>फिर से</Button>; }
