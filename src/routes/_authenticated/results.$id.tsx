import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Check, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Card, Empty, PageHeader } from "@/components/app/ui";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/results/$id")({
  head: () => ({ meta: [{"title": "टेस्ट रिज़ल्ट — Bihar Board Exam Saathi"}, {"name": "description", "content": "विस्तृत टेस्ट परिणाम"}, {"property": "og:title", "content": "टेस्ट रिज़ल्ट — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "विस्तृत टेस्ट परिणाम"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: Results,
});

function Results() {
  const { id } = Route.useParams();
  const a = useQuery({ queryKey: ["attempt", id], queryFn: async () => (await supabase.from("test_attempts").select("*, tests(title, duration_minutes)").eq("id", id).single()).data });
  const rev = useQuery({ queryKey: ["review", id], queryFn: async () => (await supabase.rpc("attempt_review", { _attempt_id: id })).data ?? [] });
  const chapters = useQuery({
    queryKey: ["rev-ch", id, rev.data?.length], enabled: !!rev.data?.length,
    queryFn: async () => { const ids = [...new Set(rev.data!.map((r) => r.chapter_id).filter(Boolean))] as string[]; return (await supabase.from("chapters").select("id,title_hi").in("id", ids)).data ?? []; },
  });
  if (a.isPending) return <Skeleton className="h-60" />;
  if (!a.data || !a.data.submitted_at) return <Empty title="रिज़ल्ट उपलब्ध नहीं" />;
  const d = a.data;
  const attempted = (d.correct ?? 0) + (d.incorrect ?? 0);
  const acc = attempted ? Math.round(((d.correct ?? 0) / attempted) * 100) : 0;
  const mins = Math.round((new Date(d.submitted_at!).getTime() - new Date(d.started_at).getTime()) / 60000);
  const byCh = new Map<string, { c: number; t: number }>();
  for (const r of rev.data ?? []) { if (!r.chapter_id) continue; const v = byCh.get(r.chapter_id) ?? { c: 0, t: 0 }; v.t++; if (r.selected_index === r.correct_index) v.c++; byCh.set(r.chapter_id, v); }
  const name = (cid: string) => chapters.data?.find((c) => c.id === cid)?.title_hi ?? "अध्याय";
  const weak = [...byCh.entries()].filter(([, v]) => v.c / v.t < 0.6);
  return (
    <div className="space-y-4">
      <PageHeader title="टेस्ट रिज़ल्ट" subtitle={(d.tests as { title: string } | null)?.title} />
      <section className="rounded-3xl bg-hero p-6 text-navy-foreground">
        <p className="text-sm opacity-80">कुल स्कोर</p>
        <p className="font-display text-5xl font-extrabold">{d.score}<span className="text-xl opacity-70"> / {d.total}</span></p>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5 text-sm">
          {[["सही", d.correct], ["गलत", d.incorrect], ["छोड़े", d.unattempted], ["सटीकता", `${acc}%`], ["समय", `${mins} मिनट`]].map(([l, v]) => <div key={l as string} className="rounded-xl bg-navy-foreground/10 p-2"><p className="text-xs opacity-75">{l}</p><p className="font-bold">{v}</p></div>)}
        </div>
      </section>
      <Card>
        <h2 className="font-bold">अध्याय-वार प्रदर्शन</h2>
        <div className="mt-2 space-y-1 text-sm">{[...byCh.entries()].map(([cid, v]) => <p key={cid} className="flex justify-between"><span>{name(cid)}</span><span>{v.c}/{v.t}</span></p>)}</div>
        {weak.length > 0 && <p className="mt-3 text-sm">📌 सुझाया रिविज़न: {weak.map(([cid]) => <Link key={cid} to="/chapters/$id" params={{ id: cid }} className="mr-2 font-semibold text-primary">{name(cid)}</Link>)}</p>}
      </Card>
      <h2 className="text-lg font-bold">उत्तर समीक्षा</h2>
      {(rev.data ?? []).map((r, i) => {
        const ok = r.selected_index === r.correct_index; const opts = r.options as string[];
        return (
          <Card key={r.question_id}>
            <p className="flex items-start gap-2 font-semibold">{r.selected_index == null ? <span className="text-xs text-muted-foreground">छोड़ा</span> : ok ? <Check className="h-5 w-5 text-leaf" /> : <X className="h-5 w-5 text-destructive" />} Q{i + 1}. {r.question_text}</p>
            <p className="mt-2 text-sm">सही: <strong>{"ABCD"[r.correct_index ?? 0]}. {opts[r.correct_index ?? 0]}</strong>{r.selected_index != null && !ok && <> · आपका: {"ABCD"[r.selected_index]}. {opts[r.selected_index]}</>}</p>
            {r.explanation && <p className="mt-1 text-sm text-muted-foreground">{r.explanation}</p>}
          </Card>
        );
      })}
      <Button asChild variant="outline"><Link to="/mock-tests">सभी टेस्ट</Link></Button>
    </div>
  );
}
