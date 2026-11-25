import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { subjectsQuery } from "@/lib/queries";
import { questionsByIds } from "@/lib/learning";
import { McqCard } from "@/components/app/McqCard";
import { Card, Empty, PageHeader } from "@/components/app/ui";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/revision")({
  head: () => ({ meta: [{"title": "आज का रिवीजन — Bihar Board Exam Saathi"}, {"name": "description", "content": "स्पेस्ड रिवीजन: सही समय पर कमज़ोर प्रश्नों को दोहराएँ"}, {"property": "og:title", "content": "आज का रिवीजन — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "स्पेस्ड रिवीजन: सही समय पर कमज़ोर प्रश्नों को दोहराएँ"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: Revision,
});

function Revision() {
  const { user, profile } = useAuth();
  const subjects = useQuery(subjectsQuery(profile));
  const today = new Date().toISOString().slice(0, 10);
  const items = useQuery({ queryKey: ["revision", user?.id, profile?.board_code, profile?.class_level, profile?.stream], enabled: !!subjects.data, queryFn: async () => {
    if (!user || !subjects.data?.length) return [];
    return (await supabase.from("revision_items").select("*, questions!inner(subject_id)").eq("user_id", user.id).in("questions.subject_id", subjects.data.map((s) => s.id)).order("due_at").limit(500)).data ?? [];
  } });
  const settings = useQuery({ queryKey: ["rev-settings"], queryFn: async () => (await supabase.from("app_settings").select("value").eq("key", "revision").maybeSingle()).data?.value as { intervals?: number[] } | undefined });
  const due = (items.data ?? []).filter((i) => i.due_at <= today);
  const upcoming = (items.data ?? []).filter((i) => i.due_at > today);
  const qs = useQuery({ queryKey: ["rev-qs", due.map((d) => d.question_id).join()], enabled: due.length > 0, queryFn: () => questionsByIds(due.slice(0, 30).map((d) => d.question_id)) });
  const iv = settings.data?.intervals ?? [1, 3, 7, 14, 30];
  const week = Array.from({ length: 7 }, (_, k) => { const d = new Date(); d.setDate(d.getDate() + k + 1); const s = d.toISOString().slice(0, 10); return { s, n: upcoming.filter((u) => u.due_at === s).length, d }; });

  return (
    <div className="space-y-4">
      <PageHeader title="आज का रिवीजन" subtitle={`गलत उत्तर ${iv.join(" → ")} दिन के अंतराल पर लौटते हैं। सही करते रहें तो अंतराल बढ़ता है।`} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-[1fr_1fr_2fr]">
        <Card className="p-4"><p className="text-xs text-muted-foreground">आज बाकी</p><p className="text-3xl font-bold text-navy">{items.isPending ? "…" : due.length}</p></Card>
        <Card className="p-4"><p className="text-xs text-muted-foreground">आगे निर्धारित</p><p className="text-3xl font-bold text-navy">{items.isPending ? "…" : upcoming.length}</p></Card>
        <Card className="col-span-2 p-4 md:col-span-1"><p className="text-xs text-muted-foreground">अगले 7 दिन</p><div className="mt-2 flex items-end gap-2">{week.map((w) => <div key={w.s} className="flex flex-1 flex-col items-center gap-1"><div className="w-full rounded bg-primary/80" style={{ height: `${Math.min(48, 4 + w.n * 6)}px` }} /><span className="text-[10px] text-muted-foreground">{w.d.toLocaleDateString("hi-IN", { weekday: "short" })}</span></div>)}</div></Card>
      </div>
      {items.isPending || (due.length > 0 && qs.isPending) ? <Skeleton className="h-40" /> : due.length === 0 ? <Empty title="आज का रिवीजन पूरा ✅" hint="अभ्यास में गलत हुए प्रश्न यहाँ तय दिनों पर लौटेंगे।" /> :
        <div className="space-y-3">{qs.data?.map((q, i) => <McqCard key={q.id} q={q} index={i} />)}{due.length > 30 && <p className="text-center text-sm text-muted-foreground">पहले 30 प्रश्न दिखाए गए। इन्हें पूरा करके पेज रीफ़्रेश करें।</p>}</div>}
    </div>
  );
}
