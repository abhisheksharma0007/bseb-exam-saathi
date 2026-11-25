import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Square, ArrowRight } from "lucide-react";
import { ICONS3D } from "@/lib/icons3d";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { subjectsQuery } from "@/lib/queries";
import { streamTeacher } from "@/lib/ai/client";
import { tone, type Readiness } from "@/lib/learning";
import { Card, PageHeader } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ContentReportButton } from "@/components/app/ContentReportButton";

export const Route = createFileRoute("/_authenticated/mentor")({
  head: () => ({ meta: [{"title": "मेरा Exam Mentor — तैयारी स्कोर — Bihar Board Exam Saathi"}, {"name": "description", "content": "आपके असली अभ्यास डेटा पर आधारित तैयारी स्कोर और आज का प्लान"}, {"property": "og:title", "content": "मेरा Exam Mentor — तैयारी स्कोर — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "आपके असली अभ्यास डेटा पर आधारित तैयारी स्कोर और आज का प्लान"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: Mentor,
});

const PARTS: [keyof Readiness, string, number][] = [["mastery", "अध्याय महारत", 35], ["tests", "मॉक टेस्ट", 25], ["accuracy", "उत्तर सटीकता (30 दिन)", 20], ["consistency", "नियमितता (14 दिन)", 10], ["revision", "रिवीजन पूरा", 10]];

function Bar({ v }: { v: number | null | undefined }) {
  return <div className="h-2 w-full rounded-full bg-muted"><div className={`h-2 rounded-full ${tone(v)}`} style={{ width: `${v ?? 0}%` }} /></div>;
}

function Mentor() {
  const { profile, user } = useAuth();
  const rd = useQuery({ queryKey: ["readiness", user?.id, profile?.board_code, profile?.class_level, profile?.stream], queryFn: async () => { const { data, error } = await supabase.rpc("readiness", {}); if (error) throw error; return data as unknown as Readiness; } });
  const mast = useQuery({ queryKey: ["mastery", user?.id, profile?.board_code, profile?.class_level, profile?.stream], queryFn: async () => (await supabase.rpc("chapter_mastery", {})).data ?? [] });
  const subjects = useQuery(subjectsQuery(profile));
  const chapters = useQuery({ queryKey: ["mentor-ch", (mast.data ?? []).map((m) => m.chapter_id).join()], enabled: !!mast.data?.length, queryFn: async () => (await supabase.from("chapters").select("id,title_hi").in("id", (mast.data ?? []).map((m) => m.chapter_id))).data ?? [] });
  const [plan, setPlan] = useState("");
  const [busy, setBusy] = useState(false);
  const ab = useRef<AbortController | null>(null);

  async function ask() {
    setBusy(true); setPlan(""); ab.current = new AbortController();
    try { await streamTeacher({ mode: "mentor", messages: [{ role: "user", content: "मुझे आज क्या पढ़ना चाहिए? मेरे डेटा के आधार पर आज का प्लान दो।" }] }, setPlan, ab.current.signal); }
    catch (e) { if ((e as Error).name !== "AbortError") toast.error((e as Error).message); }
    finally { setBusy(false); }
  }

  const bySubject = (subjects.data ?? []).map((s) => {
    const ms = (mast.data ?? []).filter((m) => m.subject_id === s.id && m.mastery != null);
    return { s, n: ms.length, v: ms.length ? Math.round(ms.reduce((a, m) => a + (m.mastery ?? 0), 0) / ms.length) : null };
  });
  const chName = new Map((chapters.data ?? []).map((c) => [c.id, c.title_hi]));
  const weak = (mast.data ?? []).filter((m) => m.mastery != null && m.mastery < 60).sort((a, b) => (a.mastery ?? 0) - (b.mastery ?? 0)).slice(0, 5);
  const r = rd.data;

  return (
    <div className="space-y-5">
      <PageHeader title="मेरा Exam Mentor" subtitle={`${profile?.board_code ?? "BSEB"} · आपकी तैयारी, आपकी अगली प्राथमिकता`} />
      <div className="grid gap-4 md:grid-cols-[1.1fr_1fr]">
        <section className="mentor-readiness border-y py-5">
          <p className="text-sm font-semibold text-muted-foreground">सांकेतिक तैयारी स्कोर</p>
          {rd.isPending ? <Skeleton className="mt-3 h-24" /> : r?.overall == null ? (
            <div className="mt-2"><p className="font-display text-3xl font-bold text-navy">—</p><p className="mt-1 text-sm text-muted-foreground">स्कोर बनाने के लिए अभी पर्याप्त डेटा नहीं। कम से कम एक अध्याय में 5+ MCQ हल करें या एक मॉक टेस्ट दें।</p></div>
          ) : (
            <div className="mt-2 flex items-end gap-3"><p className="font-display text-5xl font-bold text-navy">{r.overall}<span className="text-xl">/100</span></p><p className="pb-2 text-xs text-muted-foreground">डेटा कवरेज {r.coverage_weight}%</p></div>
          )}
          <details className="mt-4 border-t pt-3"><summary className="cursor-pointer text-sm font-semibold text-primary">स्कोर की पूरी जानकारी</summary><div className="mt-4 space-y-3">
            {PARTS.map(([k, l, w]) => <div key={k}><div className="mb-1 flex justify-between text-xs"><span>{l} <span className="text-muted-foreground">· भार {w}%</span></span><span className="font-semibold">{r?.[k] == null ? "डेटा नहीं" : `${r[k]}%`}</span></div><Bar v={r?.[k] as number | null} /></div>)}
          </div></details>
          <p className="mt-4 text-[11px] text-muted-foreground">यह केवल आपकी तैयारी का संकेत है, आधिकारिक परिणाम या बोर्ड अंकों की गारंटी नहीं। जिन हिस्सों का डेटा नहीं है उन्हें गिनती से बाहर रखा गया है।</p>
        </section>
        <section className="flex flex-col border-y border-leaf/25 bg-leaf-soft/40 p-5">
          <div className="flex items-center gap-2"><span className="quick-tile3d tile-green"><img src={ICONS3D.ai} alt="" width={160} height={160} loading="lazy" className="h-10 w-10 object-contain" /></span><p className="font-bold">आज क्या पढ़ूँ?</p></div>
          {!plan && !busy && <p className="mt-2 text-sm text-muted-foreground">Mentor आपकी महारत, गलतियों, टेस्ट और रिवीजन को देखकर आज का ठोस प्लान बनाएगा।</p>}
          {plan ? <div className="prose-note mt-3 max-h-[28rem] overflow-y-auto text-sm"><ReactMarkdown>{plan}</ReactMarkdown></div> : busy && <p className="mt-3 animate-pulse text-sm text-muted-foreground">आपका डेटा देख रहा हूँ…</p>}
          <div className="mt-auto flex gap-2 pt-4">
            {busy ? <Button variant="outline" onClick={() => ab.current?.abort()}><Square /> रोकें</Button> : <Button variant="saffron" onClick={ask}>{plan ? "नया प्लान बनाएँ" : "आज का प्लान बनाएँ"}</Button>}
            {plan && !busy && <ContentReportButton contentType="ai" excerpt={plan} label="Report answer" />}
          </div>
        </section>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Link to="/revision"><Card className="h-full hover:border-primary"><span className="quick-tile3d tile-blue"><img src={ICONS3D.progress} alt="" width={160} height={160} loading="lazy" className="h-10 w-10 object-contain" /></span><p className="mt-3 font-bold">आज का रिवीजन</p><p className="text-sm text-muted-foreground">{r ? `${r.revision_due} प्रश्न बाकी` : "…"}</p></Card></Link>
        <Link to="/practice/smart"><Card className="h-full hover:border-primary"><span className="quick-tile3d tile-orange"><img src={ICONS3D.mcq} alt="" width={160} height={160} loading="lazy" className="h-10 w-10 object-contain" /></span><p className="mt-3 font-bold">स्मार्ट अभ्यास</p><p className="text-sm text-muted-foreground">आपके स्तर के अनुसार प्रश्न</p></Card></Link>
        <Link to="/mistakes"><Card className="h-full hover:border-primary"><span className="quick-tile3d tile-rose"><img src={ICONS3D.paper} alt="" width={160} height={160} loading="lazy" className="h-10 w-10 object-contain" /></span><p className="mt-3 font-bold">गलती नोटबुक</p><p className="text-sm text-muted-foreground">गलत प्रश्न दोबारा करें</p></Card></Link>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <Card><p className="font-bold">विषय-वार तैयारी</p><div className="mt-3 space-y-3">{bySubject.map(({ s, n, v }) => <div key={s.id}><div className="mb-1 flex justify-between text-sm"><span>{s.name_hi}</span><span className="text-xs text-muted-foreground">{v == null ? "डेटा नहीं" : `${v}% · ${n} अध्याय`}</span></div><Bar v={v} /></div>)}</div></Card>
        <Card><p className="font-bold">कमज़ोर अध्याय</p>{weak.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">अभी कोई कमज़ोर अध्याय नहीं मिला (या पर्याप्त डेटा नहीं)।</p> :
          <ul className="mt-3 space-y-2">{weak.map((m) => <li key={m.chapter_id} className="flex items-center justify-between gap-2 text-sm"><Link to="/chapters/$id" params={{ id: m.chapter_id }} className="truncate hover:text-primary">{chName.get(m.chapter_id) ?? "अध्याय"}</Link><span className="shrink-0 rounded-full bg-destructive/10 px-2 text-xs font-semibold text-destructive">{m.mastery}% · {m.correct}/{m.answered}</span></li>)}</ul>}</Card>
      </div>
    </div>
  );
}
