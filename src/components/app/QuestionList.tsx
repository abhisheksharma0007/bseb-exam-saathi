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
import { Search } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { selectedScopeIds } from "@/lib/resources";

const PAGE = 10;
type Filter = { vvi?: boolean; sourceTypes?: string[]; };

export function QuestionBrowser({ filter }: { filter: Filter }) {
  const { profile } = useAuth();
  return <ScopedQuestionBrowser key={`${profile?.board_code}:${profile?.class_level}:${profile?.stream}`} filter={filter} />;
}

function ScopedQuestionBrowser({ filter }: { filter: Filter }) {
  const { profile } = useAuth();
  const subjects = useQuery(subjectsQuery(profile));
  const [subject, setSubject] = useState("");
  const [qtype, setQtype] = useState("");
  const [search, setSearch] = useState("");
  const [marks, setMarks] = useState("");
  const [page, setPage] = useState(0);
  const ids = subjects.data?.map((s) => s.id) ?? [];
  const selectedIds = selectedScopeIds(ids, subject);
  const q = useQuery({
    queryKey: ["qbrowse", filter, subject, qtype, search, marks, page, ids.join()],
    enabled: selectedIds.length > 0,
    queryFn: async () => {
      let r = supabase.from("questions").select(Q_COLS, { count: "exact" }).in("subject_id", selectedIds);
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
  const choose = (setter: (v: string) => void) => (value: string) => { setter(value === "all" ? "" : value); setPage(0); };
  const rows = q.data?.rows ?? [];
  return (
    <div>
      <div className="mb-5 space-y-3 border-b pb-5">
        <div className="relative"><Search className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-muted-foreground" /><Input aria-label="प्रश्न खोजें" placeholder="प्रश्न खोजें…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} className="h-11 bg-card pl-10" /></div>
        <div className="grid grid-cols-3 gap-2">
          <Select value={subject || "all"} onValueChange={choose(setSubject)}><SelectTrigger aria-label="विषय" className="h-11 bg-card"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">सभी विषय</SelectItem>{subjects.data?.map((s) => <SelectItem key={s.id} value={s.id}>{s.name_hi}</SelectItem>)}</SelectContent></Select>
          <Select value={qtype || "all"} onValueChange={choose(setQtype)}><SelectTrigger aria-label="प्रकार" className="h-11 bg-card"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">सभी प्रकार</SelectItem><SelectItem value="mcq">वस्तुनिष्ठ</SelectItem><SelectItem value="short">लघु उत्तरीय</SelectItem><SelectItem value="long">दीर्घ उत्तरीय</SelectItem></SelectContent></Select>
          <Select value={marks || "all"} onValueChange={choose(setMarks)}><SelectTrigger aria-label="अंक" className="h-11 bg-card"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">सभी अंक</SelectItem>{[1, 2, 3, 5].map((m) => <SelectItem key={m} value={String(m)}>{m} अंक</SelectItem>)}</SelectContent></Select>
        </div>
        {q.data && <p className="text-xs text-muted-foreground">{q.data.count} प्रश्न मिले</p>}
      </div>
      {subjects.isPending || (selectedIds.length > 0 && q.isPending) ? <Skeleton className="h-40 rounded-2xl" /> : q.error || subjects.error ? <ErrorBox error={q.error ?? subjects.error} />
        : rows.length === 0 ? <Empty title="कोई प्रश्न नहीं मिला" hint="सत्यापित प्रश्न जुड़ते ही यहाँ दिखेंगे।" />
        : <div className="space-y-3">{rows.map((r, i) => r.qtype === "mcq" ? <McqCard key={r.id} q={r} index={page * PAGE + i} /> : <SubjectiveCard key={r.id} q={r} />)}</div>}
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
