import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { z } from "zod";
import { Search as SearchIcon, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { subjectsQuery } from "@/lib/queries";
import { Card, Empty, PageHeader, SourceBadge } from "@/components/app/ui";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/search")({
  validateSearch: z.object({ q: z.string().optional() }),
  head: () => ({ meta: [{"title": "खोजें — Bihar Board Exam Saathi"}, {"name": "description", "content": "विषय, अध्याय, नोट्स, PYQ और VVI प्रश्न खोजें"}, {"property": "og:title", "content": "खोजें — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "विषय, अध्याय, नोट्स, PYQ और VVI प्रश्न खोजें"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: SearchPage,
});

const RKEY = "recent-searches";
// typo tolerance: search each word ≥3 chars, also with last char dropped
const terms = (s: string) => [...new Set(s.trim().split(/\s+/).filter((w) => w.length >= 2).flatMap((w) => (w.length > 4 ? [w, w.slice(0, -1)] : [w])))].slice(0, 6);
const orIlike = (cols: string[], ts: string[]) => ts.flatMap((t) => cols.map((c) => `${c}.ilike.%${t.replace(/[%,()]/g, "")}%`)).join(",");

function SearchPage() {
  const { q: initial } = Route.useSearch();
  const { profile } = useAuth();
  const subjects = useQuery(subjectsQuery(profile));
  const [q, setQ] = useState(initial ?? "");
  const [debounced, setDebounced] = useState(initial ?? "");
  const [recent, setRecent] = useState<string[]>([]);
  useEffect(() => { try { setRecent(JSON.parse(localStorage.getItem(RKEY) ?? "[]")); } catch { /* */ } }, []);
  useEffect(() => { const t = setTimeout(() => setDebounced(q), 300); return () => clearTimeout(t); }, [q]);
  const sids = (subjects.data ?? []).map((s) => s.id);
  const ts = terms(debounced);

  const res = useQuery({
    queryKey: ["search", debounced, sids.join()], enabled: ts.length > 0 && sids.length > 0,
    queryFn: async () => {
      const [ch, notes, qs] = await Promise.all([
        supabase.from("chapters").select("id,title_hi,title_en,subject_id").in("subject_id", sids).eq("status", "published").or(orIlike(["title_hi", "title_en", "overview"], ts)).limit(10),
        supabase.from("notes").select("id,title,kind,chapter_id,chapters!inner(subject_id,title_hi)").eq("status", "published").in("chapters.subject_id", sids).or(orIlike(["title", "body"], ts)).limit(10),
        supabase.from("questions").select("id,question_text,chapter_id,source_type,year,is_vvi,qtype").eq("status", "published").is("deleted_at", null).in("subject_id", sids).or(orIlike(["question_text"], ts)).limit(20),
      ]);
      return { ch: ch.data ?? [], notes: notes.data ?? [], qs: qs.data ?? [] };
    },
  });
  useEffect(() => {
    if (!res.data || debounced.trim().length < 2) return;
    const n = [debounced.trim(), ...recent.filter((r) => r !== debounced.trim())].slice(0, 8);
    setRecent(n); localStorage.setItem(RKEY, JSON.stringify(n));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [res.data]);

  const ql = debounced.toLowerCase();
  const subjHits = (subjects.data ?? []).filter((s) => ql && (s.name_hi.includes(debounced) || s.name_en.toLowerCase().includes(ql)));
  const pyq = res.data?.qs.filter((x) => x.source_type === "official_pyq") ?? [];
  const vvi = res.data?.qs.filter((x) => x.is_vvi && x.source_type !== "official_pyq") ?? [];
  const other = res.data?.qs.filter((x) => !x.is_vvi && x.source_type !== "official_pyq") ?? [];
  const total = subjHits.length + (res.data ? res.data.ch.length + res.data.notes.length + res.data.qs.length : 0);

  const Section = ({ title, children, n }: { title: string; n: number; children: React.ReactNode }) => n === 0 ? null : <div><p className="mb-2 text-sm font-bold text-navy">{title} <span className="text-muted-foreground">({n})</span></p><div className="space-y-2">{children}</div></div>;
  const QItem = ({ x }: { x: { id: string; question_text: string; chapter_id: string | null; source_type: string; year: number | null } }) => (
    <Card className="p-3">{x.chapter_id ? <Link to="/chapters/$id" params={{ id: x.chapter_id }} className="text-sm hover:text-primary">{x.question_text.slice(0, 160)}</Link> : <p className="text-sm">{x.question_text.slice(0, 160)}</p>}<div className="mt-1"><SourceBadge type={x.source_type} year={x.year} /></div></Card>);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <PageHeader title="खोजें" subtitle="हिंदी या English में — विषय, अध्याय, नोट्स, सूत्र, PYQ, VVI" />
      <div className="relative">
        <SearchIcon className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
        <input autoFocus className="h-12 w-full rounded-2xl border bg-card pl-10 pr-10 text-base" placeholder="जैसे: प्रकाश, quadratic, लोकतंत्र…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="खोजें" />
        {q && <button className="absolute right-3 top-3" onClick={() => setQ("")} aria-label="साफ़ करें"><X className="h-5 w-5" /></button>}
      </div>
      {!debounced.trim() && recent.length > 0 && <div className="flex flex-wrap gap-2">{recent.map((r) => <button key={r} onClick={() => setQ(r)} className="rounded-full border bg-card px-3 py-1 text-sm">{r}</button>)}</div>}
      {ts.length > 0 && (res.isFetching || subjects.isPending ? <Skeleton className="h-40" /> : total === 0 ? <Empty title="कुछ नहीं मिला" hint="दूसरे शब्द या दूसरी भाषा में खोजें।" /> : (
        <div className="space-y-5">
          <Section title="विषय" n={subjHits.length}>{subjHits.map((s) => <Link key={s.id} to="/subjects/$id" params={{ id: s.id }}><Card className="p-3 text-sm font-semibold hover:border-primary">{s.name_hi} · {s.name_en}</Card></Link>)}</Section>
          <Section title="अध्याय" n={(res.data?.ch ?? []).length}>{(res.data?.ch ?? []).map((c) => <Link key={c.id} to="/chapters/$id" params={{ id: c.id }}><Card className="p-3 text-sm font-semibold hover:border-primary">{c.title_hi}{c.title_en ? ` · ${c.title_en}` : ""}</Card></Link>)}</Section>
          <Section title="नोट्स व सूत्र" n={(res.data?.notes ?? []).length}>{(res.data?.notes ?? []).map((n) => <Link key={n.id} to="/chapters/$id" params={{ id: n.chapter_id }}><Card className="p-3 text-sm hover:border-primary"><span className="font-semibold">{n.title}</span> <span className="text-xs text-muted-foreground">· {(n.chapters as { title_hi: string }).title_hi}</span></Card></Link>)}</Section>
          <Section title="पिछले वर्ष के प्रश्न (PYQ)" n={pyq.length}>{pyq.map((x) => <QItem key={x.id} x={x} />)}</Section>
          <Section title="VVI प्रश्न" n={vvi.length}>{vvi.map((x) => <QItem key={x.id} x={x} />)}</Section>
          <Section title="अन्य प्रश्न" n={other.length}>{other.map((x) => <QItem key={x.id} x={x} />)}</Section>
        </div>
      ))}
    </div>
  );
}
