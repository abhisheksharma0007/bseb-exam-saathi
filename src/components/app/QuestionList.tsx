import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Q_COLS, subjectsQuery, type QuestionRow } from "@/lib/queries";
import { McqCard } from "./McqCard";
import { Card, Empty, ErrorBox, SourceBadge } from "./ui";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

const PAGE = 10;
type Filter = { vvi?: boolean; sourceTypes?: string[]; };

export function QuestionBrowser({ filter }: { filter: Filter }) {
  const { profile } = useAuth();
  const subjects = useQuery(subjectsQuery(profile));
  const [subject, setSubject] = useState("");
  const [qtype, setQtype] = useState("");
  const [search, setSearch] = useState("");
  const [marks, setMarks] = useState("");
  const [page, setPage] = useState(0);
  const ids = subjects.data?.map((s) => s.id) ?? [];
  const q = useQuery({
    queryKey: ["qbrowse", filter, subject, qtype, search, marks, page, ids.join()],
    enabled: ids.length > 0,
    queryFn: async () => {
      let r = supabase.from("questions").select(Q_COLS, { count: "exact" }).in("subject_id", subject ? [subject] : ids);
      if (filter.vvi) r = r.eq("is_vvi", true);
      if (filter.sourceTypes) r = r.in("source_type", filter.sourceTypes as never);
      if (qtype) r = r.eq("qtype", qtype);
      if (marks) r = r.eq("marks", Number(marks));
      if (search.trim()) r = r.ilike("question_text", `%${search.trim()}%`);
      const { data, error, count } = await r.order("year", { ascending: false, nullsFirst: false }).range(page * PAGE, page * PAGE + PAGE - 1);
      if (error) throw error;
      return { rows: (data ?? []) as QuestionRow[], count: count ?? 0 };
    },
  });
  const sel = "h-10 rounded-xl border bg-card px-3 text-sm";
  return (
    <div>
      <div className="mb-4 grid gap-2 sm:grid-cols-4">
        <Input placeholder="प्रश्न खोजें…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} className="h-10" />
        <select className={sel} value={subject} onChange={(e) => { setSubject(e.target.value); setPage(0); }} aria-label="विषय"><option value="">सभी विषय</option>{subjects.data?.map((s) => <option key={s.id} value={s.id}>{s.name_hi}</option>)}</select>
        <select className={sel} value={qtype} onChange={(e) => { setQtype(e.target.value); setPage(0); }} aria-label="प्रकार"><option value="">सभी प्रकार</option><option value="mcq">वस्तुनिष्ठ</option><option value="short">लघु उत्तरीय</option><option value="long">दीर्घ उत्तरीय</option></select>
        <select className={sel} value={marks} onChange={(e) => { setMarks(e.target.value); setPage(0); }} aria-label="अंक"><option value="">सभी अंक</option>{[1, 2, 3, 5].map((m) => <option key={m} value={m}>{m} अंक</option>)}</select>
      </div>
      {q.isLoading || subjects.isLoading ? <Skeleton className="h-40 rounded-2xl" /> : q.error ? <ErrorBox error={q.error} />
        : q.data!.rows.length === 0 ? <Empty title="कोई प्रश्न नहीं मिला" hint="सत्यापित प्रश्न जुड़ते ही यहाँ दिखेंगे।" />
        : <div className="space-y-3">{q.data!.rows.map((r, i) => r.qtype === "mcq" ? <McqCard key={r.id} q={r} index={page * PAGE + i} /> : <SubjectiveCard key={r.id} q={r} />)}</div>}
      {q.data && q.data.count > PAGE && (
        <div className="mt-4 flex items-center justify-center gap-3">
          <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>पिछला</Button>
          <span className="text-sm">{page + 1} / {Math.ceil(q.data.count / PAGE)}</span>
          <Button variant="outline" size="sm" disabled={(page + 1) * PAGE >= q.data.count} onClick={() => setPage(page + 1)}>अगला</Button>
        </div>
      )}
    </div>
  );
}

export function SubjectiveCard({ q }: { q: QuestionRow }) {
  return (
    <Card>
      <div className="flex flex-wrap gap-2"><SourceBadge type={q.source_type} year={q.year} reference={q.source_reference} />{q.is_vvi && <span className="rounded-full bg-saffron px-2 py-0.5 text-[11px] font-bold text-saffron-foreground">VVI</span>}<span className="text-[11px] text-muted-foreground">{q.marks} अंक</span></div>
      <p className="mt-2 font-semibold">{q.question_text}</p>
      {q.model_answer && <details className="mt-2 text-sm"><summary className="cursor-pointer text-primary">हल / आदर्श उत्तर</summary><div className="prose-note mt-2"><ReactMarkdown>{q.model_answer}</ReactMarkdown></div></details>}
    </Card>
  );
}
