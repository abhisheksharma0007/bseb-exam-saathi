import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Bookmark, Shuffle, Zap } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Q_COLS, subjectsQuery, type QuestionRow } from "@/lib/queries";
import { McqCard } from "@/components/app/McqCard";
import { Empty, ErrorBox, PageHeader } from "@/components/app/ui";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/practice/")({
  validateSearch: z.object({ mode: z.enum(["daily", "random", "bookmarks", "wrong"]).optional(), subject: z.string().optional() }),
  head: () => ({ meta: [{"title": "MCQ अभ्यास — Bihar Board Exam Saathi"}, {"name": "description", "content": "अध्याय, विषय और मिक्स MCQ अभ्यास"}, {"property": "og:title", "content": "MCQ अभ्यास — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "अध्याय, विषय और मिक्स MCQ अभ्यास"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: Practice,
});

function shuffle<T>(a: T[], seed: number) { const r = [...a]; let s = seed; for (let i = r.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }

function Practice() {
  const { mode, subject } = Route.useSearch();
  const { profile, user } = useAuth();
  const subjects = useQuery(subjectsQuery(profile));
  const [difficulty, setDifficulty] = useState("");
  const [score, setScore] = useState({ c: 0, t: 0 });
  const ids = subjects.data?.map((s) => s.id) ?? [];
  const active = mode || subject;
  const q = useQuery({
    queryKey: ["practice", mode, subject, difficulty, ids.join()],
    enabled: !!active && ids.length > 0,
    queryFn: async () => {
      let qids: string[] | null = null;
      if (mode === "bookmarks") qids = ((await supabase.from("bookmarks").select("question_id").eq("user_id", user!.id)).data ?? []).map((b) => b.question_id);
      if (mode === "wrong") qids = [...new Set(((await supabase.from("practice_answers").select("question_id").eq("user_id", user!.id).eq("is_correct", false).limit(200)).data ?? []).map((b) => b.question_id))];
      if (subject && !ids.includes(subject)) return [];
      let r = supabase.from("questions").select(Q_COLS).eq("qtype", "mcq").in("subject_id", subject ? [subject] : ids);
      if (qids) r = r.in("id", qids.length ? qids : ["00000000-0000-0000-0000-000000000000"]);
      if (difficulty) r = r.eq("difficulty", difficulty);
      const { data, error } = await r.limit(200);
      if (error) throw error;
      const seed = mode === "daily" ? Number(new Date().toISOString().slice(0, 10).replace(/-/g, "")) : Date.now() % 100000;
      return shuffle((data ?? []) as QuestionRow[], seed).slice(0, mode === "daily" ? 10 : 20);
    },
  });

  const modes = [
    { m: "daily", l: "डेली चैलेंज", d: "आज के 10 प्रश्न", i: Zap },
    { m: "random", l: "रैंडम मिक्स", d: "सभी विषयों से", i: Shuffle },
    { m: "bookmarks", l: "बुकमार्क", d: "सेव किए प्रश्न", i: Bookmark },
    { m: "wrong", l: "गलत प्रश्न दोहराएँ", d: "जहाँ गलती हुई", i: Shuffle },
  ] as const;

  return (
    <div>
      <PageHeader title="MCQ अभ्यास" subtitle="उत्तर दें, तुरंत व्याख्या देखें" />
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {modes.map((x) => (
          <Link key={x.m} to="/practice" search={{ mode: x.m }} className={`rounded-2xl border p-3 shadow-card ${mode === x.m ? "border-primary bg-primary-soft" : "bg-card"}`}>
            <x.i className="h-5 w-5 text-primary" /><p className="mt-1 text-sm font-bold">{x.l}</p><p className="text-xs text-muted-foreground">{x.d}</p>
          </Link>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {subjects.data?.map((s) => <Link key={s.id} to="/practice" search={{ subject: s.id }} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${subject === s.id ? "border-primary bg-primary text-primary-foreground" : "bg-card"}`}>{s.name_hi}</Link>)}
      </div>
      {active && (
        <>
          <div className="mt-4 flex items-center justify-between">
            <select className="h-9 rounded-xl border bg-card px-3 text-sm" value={difficulty} onChange={(e) => setDifficulty(e.target.value)} aria-label="कठिनाई"><option value="">सभी कठिनाई</option><option value="easy">आसान</option><option value="medium">मध्यम</option><option value="hard">कठिन</option></select>
            <span className="rounded-full bg-leaf-soft px-3 py-1 text-sm font-bold text-leaf">{score.c}/{score.t} सही</span>
          </div>
          <div className="mt-3 space-y-3">
            {subjects.isPending || q.isFetching ? <Skeleton className="h-48 rounded-2xl" /> : q.error ? <ErrorBox error={q.error} /> : !q.data?.length ? <Empty title="कोई प्रश्न नहीं" hint="इस बोर्ड और चयन के प्रश्न अभी प्रकाशित नहीं हैं।" /> :
              q.data.map((x, i) => <McqCard key={x.id} q={x} index={i} onAnswered={(c) => setScore((s) => ({ c: s.c + (c ? 1 : 0), t: s.t + 1 }))} />)}
          </div>
          {q.data && q.data.length > 0 && <Button variant="outline" className="mt-4" onClick={() => { setScore({ c: 0, t: 0 }); q.refetch(); }}>नए प्रश्न</Button>}
        </>
      )}
    </div>
  );
}
