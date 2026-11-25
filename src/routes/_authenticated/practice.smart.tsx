import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { subjectsQuery, type QuestionRow } from "@/lib/queries";
import { questionsByIds } from "@/lib/learning";
import { McqCard } from "@/components/app/McqCard";
import { Card, Empty, PageHeader } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { selectedScopeIds } from "@/lib/resources";

export const Route = createFileRoute("/_authenticated/practice/smart")({
  head: () => ({ meta: [{"title": "स्मार्ट अभ्यास — Bihar Board Exam Saathi"}, {"name": "description", "content": "आपके प्रदर्शन के अनुसार कठिनाई बदलने वाला अभ्यास"}, {"property": "og:title", "content": "स्मार्ट अभ्यास — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "आपके प्रदर्शन के अनुसार कठिनाई बदलने वाला अभ्यास"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: SmartPage,
});

function SmartPage() {
  const { profile } = useAuth();
  return <Smart key={`${profile?.board_code}:${profile?.class_level}:${profile?.stream}`} />;
}

function Smart() {
  const { profile } = useAuth();
  const subjects = useQuery(subjectsQuery(profile));
  const [subject, setSubject] = useState("");
  const [set, setSet] = useState<{ q: QuestionRow; reason: string }[] | null>(null);
  const [round, setRound] = useState({ done: 0, ok: 0 });
  const [busy, setBusy] = useState(false);

  async function load() {
    const ids = selectedScopeIds((subjects.data ?? []).map((s) => s.id), subject);
    if (!ids.length) return toast.error("कोई विषय नहीं मिला");
    setBusy(true);
    const { data, error } = await supabase.rpc("adaptive_questions", { _subject_ids: ids, _n: 10 });
    if (error) { setBusy(false); return toast.error(error.message); }
    const qs = await questionsByIds((data ?? []).map((d) => d.id)).catch(() => []);
    const reason = new Map((data ?? []).map((d) => [d.id, d.reason]));
    setSet(qs.map((q) => ({ q, reason: reason.get(q.id) ?? "" }))); setRound({ done: 0, ok: 0 }); setBusy(false);
  }

  return (
    <div className="space-y-4">
      <PageHeader title="स्मार्ट अभ्यास" subtitle="पिछले 10 उत्तरों से कठिनाई तय होती है; कमज़ोर अध्याय और पहले गलत हुए प्रश्न पहले आते हैं।" />
      <Card className="flex flex-wrap items-end gap-3">
        <div className="flex-1"><label className="text-sm font-medium" htmlFor="ss">विषय</label>
          <select id="ss" className="mt-1 h-11 w-full rounded-xl border bg-card px-3 text-sm" value={subject} onChange={(e) => setSubject(e.target.value)}><option value="">सभी विषय (मिश्रित)</option>{subjects.data?.map((s) => <option key={s.id} value={s.id}>{s.name_hi}</option>)}</select></div>
        <Button size="lg" variant="saffron" disabled={busy || subjects.isPending || !subjects.data?.length} onClick={load}>{busy ? "प्रश्न चुन रहे हैं…" : set ? "अगला सेट" : "शुरू करें"}</Button>
      </Card>
      {set && (set.length === 0 ? <Empty title="इस विषय में अभी प्रकाशित MCQ नहीं हैं" /> : <>
        <p className="text-sm text-muted-foreground">इस सेट में: {round.done}/{set.length} हल · {round.ok} सही</p>
        <div className="space-y-3">{set.map(({ q, reason }, i) => <div key={q.id}><p className="mb-1 text-xs font-semibold text-primary">{reason} · {q.difficulty}</p><McqCard q={q} index={i} onAnswered={(c) => setRound((r) => ({ done: r.done + 1, ok: r.ok + (c ? 1 : 0) }))} /></div>)}</div>
      </>)}
    </div>
  );
}
