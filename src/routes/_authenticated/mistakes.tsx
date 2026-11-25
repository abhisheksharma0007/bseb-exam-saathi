import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { subjectsQuery } from "@/lib/queries";
import { ERROR_TYPES, errorLabel, questionsByIds } from "@/lib/learning";
import { McqCard } from "@/components/app/McqCard";
import { Card, Empty, PageHeader } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/mistakes")({
  head: () => ({ meta: [{"title": "गलती नोटबुक — Bihar Board Exam Saathi"}, {"name": "description", "content": "आपके गलत उत्तर, गलती के प्रकार और दोबारा अभ्यास"}, {"property": "og:title", "content": "गलती नोटबुक — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "आपके गलत उत्तर, गलती के प्रकार और दोबारा अभ्यास"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: Mistakes,
});

function Mistakes() {
  const { user, profile } = useAuth();
  const qc = useQueryClient();
  const [subject, setSubject] = useState("");
  const [etype, setEtype] = useState("");
  const [showResolved, setShowResolved] = useState(false);
  const [retry, setRetry] = useState(false);
  const subjects = useQuery(subjectsQuery(profile));
  const list = useQuery({
    queryKey: ["mistakes", user?.id, profile?.board_code, profile?.class_level, profile?.stream, showResolved],
    queryFn: async () => {
      if (!user || !subjects.data?.length) return [];
      return (await supabase.from("mistakes").select("*, chapters(title_hi)").eq("user_id", user.id).in("subject_id", subjects.data.map((s) => s.id)).eq("resolved", showResolved).order("last_wrong_at", { ascending: false }).limit(300)).data ?? [];
    }, enabled: !!subjects.data,
  });
  const rows = useMemo(() => (list.data ?? []).filter((m) => (!subject || m.subject_id === subject) && (!etype || (etype === "none" ? !m.error_type : m.error_type === etype))), [list.data, subject, etype]);
  const qs = useQuery({ queryKey: ["mistake-qs", rows.map((r) => r.question_id).join()], enabled: rows.length > 0, queryFn: () => questionsByIds(rows.map((r) => r.question_id)) });
  const qMap = new Map((qs.data ?? []).map((q) => [q.id, q]));
  const stats = useMemo(() => { const s: Record<string, number> = {}; for (const m of list.data ?? []) s[m.error_type ?? "none"] = (s[m.error_type ?? "none"] ?? 0) + 1; return s; }, [list.data]);
  const resolvedCount = useQuery({ queryKey: ["mistakes-resolved", user?.id, profile?.board_code, profile?.class_level, profile?.stream], enabled: !!subjects.data, queryFn: async () => { if (!user || !subjects.data?.length) return 0; return (await supabase.from("mistakes").select("id", { count: "exact", head: true }).eq("user_id", user.id).in("subject_id", subjects.data.map((s) => s.id)).eq("resolved", true)).count ?? 0; } });

  async function setType(id: string, t: string) {
    const { error } = await supabase.from("mistakes").update({ error_type: t || null }).eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["mistakes"] });
  }
  const sel = "h-10 rounded-xl border bg-card px-3 text-sm";

  return (
    <div className="space-y-4">
      <PageHeader title="गलती नोटबुक" subtitle="हर गलत उत्तर यहाँ अपने आप जुड़ता है। सही करने पर 'सुधरा' में चला जाता है।"
        action={!showResolved && rows.length > 0 && <Button variant="saffron" onClick={() => setRetry((v) => !v)}>{retry ? "सूची देखें" : `${rows.length} प्रश्न दोबारा करें`}</Button>} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Card className="p-4"><p className="text-xs text-muted-foreground">बाकी गलतियाँ</p><p className="text-2xl font-bold text-navy">{showResolved ? "—" : list.data?.length ?? "…"}</p></Card>
        <Card className="p-4"><p className="text-xs text-muted-foreground">सुधरी गलतियाँ</p><p className="text-2xl font-bold text-leaf">{resolvedCount.data ?? "…"}</p></Card>
        <Card className="col-span-2 p-4"><p className="text-xs text-muted-foreground">गलती के प्रकार</p><div className="mt-1 flex flex-wrap gap-1">{Object.entries(stats).map(([k, v]) => <span key={k} className="rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary">{errorLabel(k === "none" ? null : k)}: {v}</span>)}{!Object.keys(stats).length && <span className="text-sm text-muted-foreground">—</span>}</div></Card>
      </div>
      <div className="flex flex-wrap gap-2">
        <select className={sel} value={subject} onChange={(e) => setSubject(e.target.value)} aria-label="विषय"><option value="">सभी विषय</option>{subjects.data?.map((s) => <option key={s.id} value={s.id}>{s.name_hi}</option>)}</select>
        <select className={sel} value={etype} onChange={(e) => setEtype(e.target.value)} aria-label="गलती का प्रकार"><option value="">सभी प्रकार</option><option value="none">प्रकार नहीं चुना</option>{ERROR_TYPES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        <Button variant={showResolved ? "default" : "outline"} size="sm" className="h-10" onClick={() => { setShowResolved((v) => !v); setRetry(false); }}>{showResolved ? "सुधरी हुई" : "सुधरी हुई दिखाएँ"}</Button>
      </div>
      {list.isPending || (rows.length > 0 && qs.isPending) ? <Skeleton className="h-40" /> : rows.length === 0 ? <Empty title={showResolved ? "अभी कोई सुधरी गलती नहीं" : "कोई गलती नहीं 🎉"} hint="MCQ अभ्यास करें — गलत उत्तर यहाँ अपने आप जुड़ेंगे।" /> :
        retry ? <div className="space-y-3">{rows.map((m, i) => qMap.get(m.question_id) && <McqCard key={m.id} q={qMap.get(m.question_id)!} index={i} onAnswered={() => { qc.invalidateQueries({ queryKey: ["mistakes-resolved"] }); }} />)}</div> :
        <div className="space-y-3">{rows.map((m) => (
          <Card key={m.id} className="p-4">
            <p className="text-sm font-medium">{qMap.get(m.question_id)?.question_text ?? "प्रश्न उपलब्ध नहीं"}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>{(m.chapters as { title_hi: string } | null)?.title_hi ?? ""}</span>
              <span>· {m.wrong_count}× गलत</span><span>· {new Date(m.last_wrong_at).toLocaleDateString("hi-IN")}</span>
              {qMap.get(m.question_id) && <span>· {qMap.get(m.question_id)!.difficulty}</span>}
              <select className="ml-auto h-8 rounded-lg border bg-background px-2 text-xs" value={m.error_type ?? ""} onChange={(e) => setType(m.id, e.target.value)} aria-label="गलती का प्रकार चुनें">
                <option value="">गलती का प्रकार चुनें</option>{ERROR_TYPES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
            </div>
          </Card>))}</div>}
    </div>
  );
}
