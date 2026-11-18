import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { AlertTriangle, TrendingDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Card, ErrorBox, PageHeader } from "@/components/app/ui";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/admin/insights")({
  head: () => ({ meta: [{"title": "इनसाइट्स — Admin — Bihar Board Exam Saathi"}, {"name": "description", "content": "असली छात्र डेटा से कार्रवाई योग्य इनसाइट्स"}, {"property": "og:title", "content": "इनसाइट्स — Admin — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "असली छात्र डेटा से कार्रवाई योग्य इनसाइट्स"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: Insights,
});

type Ins = {
  dau: number; wau: number; retention: number | null; tests_completed: number;
  subjects: { name: string; class: number; stream: string | null; answers: number; wrong_rate: number }[];
  hard_chapters: { chapter: string; subject: string; class: number; answers: number; wrong_rate: number }[];
  wrong_questions: { id: string; text: string; wrong: number }[];
  reported: { id: string; text: string; reports: number }[];
  top_bookmarked: { text: string; n: number }[];
};

function Insights() {
  const [days, setDays] = useState(7);
  const [cls, setCls] = useState<string>("");
  const q = useQuery({ queryKey: ["insights", days, cls], queryFn: async () => { const { data, error } = await supabase.rpc("admin_insights", { _days: days, _class: cls ? Number(cls) : undefined }); if (error) throw error; return data as unknown as Ins; } });
  const d = q.data;
  const worstSubj = d?.subjects.filter((s) => s.answers >= 20).sort((a, b) => b.wrong_rate - a.wrong_rate)[0];
  const tips: string[] = [];
  if (d?.hard_chapters[0]) tips.push(`छात्र कक्षा ${d.hard_chapters[0].class} ${d.hard_chapters[0].subject} के "${d.hard_chapters[0].chapter}" में संघर्ष कर रहे हैं (${d.hard_chapters[0].wrong_rate}% गलत, ${d.hard_chapters[0].answers} उत्तर)।`);
  if (worstSubj) tips.push(`${worstSubj.name} (कक्षा ${worstSubj.class}) की गलत-उत्तर दर इस अवधि में सबसे ज़्यादा है: ${worstSubj.wrong_rate}%।`);
  if (d?.reported.length) tips.push(`${d.reported.length} प्रश्नों पर एक से ज़्यादा त्रुटि रिपोर्ट हैं — सपोर्ट पेज पर जाँचें।`);
  const sel = "h-10 rounded-xl border bg-card px-3 text-sm";

  return (
    <div className="space-y-4">
      <PageHeader title="इनसाइट्स" subtitle="केवल असली गतिविधि से गणना — कोई नमूना आँकड़ा नहीं"
        action={<div className="flex gap-2"><select className={sel} value={days} onChange={(e) => setDays(Number(e.target.value))}><option value={1}>आज</option><option value={7}>7 दिन</option><option value={30}>30 दिन</option><option value={90}>90 दिन</option></select>
          <select className={sel} value={cls} onChange={(e) => setCls(e.target.value)}><option value="">सभी कक्षा</option><option value="10">कक्षा 10</option><option value="12">कक्षा 12</option></select></div>} />
      {q.error ? <ErrorBox error={q.error} /> : !d ? <Skeleton className="h-60" /> : <>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[["दैनिक सक्रिय", d.dau], ["साप्ताहिक सक्रिय", d.wau], ["7-दिन रिटेंशन", d.retention == null ? "—" : `${d.retention}%`], ["पूरे टेस्ट", d.tests_completed]].map(([l, v]) => <Card key={l as string} className="p-4"><p className="text-xs text-muted-foreground">{l}</p><p className="text-2xl font-bold text-navy">{v}</p></Card>)}
        </div>
        <Card><p className="flex items-center gap-2 font-bold"><AlertTriangle className="h-4 w-4 text-saffron" /> कार्रवाई योग्य इनसाइट्स</p>
          {tips.length ? <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{tips.map((t) => <li key={t}>{t}</li>)}</ul> : <p className="mt-2 text-sm text-muted-foreground">अभी पर्याप्त डेटा नहीं (अध्याय इनसाइट के लिए कम से कम 10 उत्तर चाहिए)।</p>}</Card>
        <div className="grid gap-4 md:grid-cols-2">
          <Card><p className="font-bold">विषय — गतिविधि व गलत दर</p><div className="mt-2 space-y-1 text-sm">{d.subjects.length ? d.subjects.map((s) => <div key={s.name + s.class + s.stream} className="flex justify-between"><span>{s.name} · {s.class}{s.stream ? ` ${s.stream}` : ""}</span><span className="text-muted-foreground">{s.answers} उत्तर · {s.wrong_rate}% गलत</span></div>) : <p className="text-muted-foreground">कोई डेटा नहीं</p>}</div></Card>
          <Card><p className="flex items-center gap-2 font-bold"><TrendingDown className="h-4 w-4 text-destructive" /> सबसे कठिन अध्याय</p><div className="mt-2 space-y-1 text-sm">{d.hard_chapters.length ? d.hard_chapters.map((c) => <div key={c.chapter} className="flex justify-between gap-2"><span className="truncate">{c.chapter} · {c.subject}</span><span className="shrink-0 text-muted-foreground">{c.wrong_rate}%</span></div>) : <p className="text-muted-foreground">कोई डेटा नहीं</p>}</div></Card>
          <Card><p className="font-bold">सबसे ज़्यादा गलत प्रश्न</p><div className="mt-2 space-y-1 text-sm">{d.wrong_questions.length ? d.wrong_questions.map((w) => <div key={w.id} className="flex justify-between gap-2"><span className="truncate">{w.text}</span><span className="shrink-0 text-muted-foreground">{w.wrong}×</span></div>) : <p className="text-muted-foreground">कोई डेटा नहीं</p>}</div></Card>
          <Card><p className="font-bold">कई बार रिपोर्ट हुए प्रश्न</p><div className="mt-2 space-y-1 text-sm">{d.reported.length ? d.reported.map((w) => <div key={w.id} className="flex justify-between gap-2"><span className="truncate">{w.text}</span><span className="shrink-0 text-destructive">{w.reports} रिपोर्ट</span></div>) : <p className="text-muted-foreground">कोई नहीं</p>}</div></Card>
          <Card><p className="font-bold">सबसे ज़्यादा बुकमार्क</p><div className="mt-2 space-y-1 text-sm">{d.top_bookmarked.length ? d.top_bookmarked.map((w) => <div key={w.text} className="flex justify-between gap-2"><span className="truncate">{w.text}</span><span className="shrink-0 text-muted-foreground">{w.n}</span></div>) : <p className="text-muted-foreground">कोई डेटा नहीं</p>}</div></Card>
        </div>
      </>}
    </div>
  );
}
