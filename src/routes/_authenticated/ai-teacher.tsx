import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { z } from "zod";
import { GraduationCap, ImagePlus, Mic, Plus, Send, Square, Volume2, X, ArrowUpRight, BookOpen, Calculator, FileText, ListChecks } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { fileToDataUrl, streamTeacher } from "@/lib/ai/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/ai-teacher")({
  validateSearch: z.object({ chapter: z.string().optional() }),
  head: () => ({ meta: [{"title": "Bihar Board AI Teacher — Bihar Board Exam Saathi"}, {"name": "description", "content": "हिंदी में डाउट पूछें, फ़ोटो से सवाल हल करें"}, {"property": "og:title", "content": "Bihar Board AI Teacher — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "हिंदी में डाउट पूछें, फ़ोटो से सवाल हल करें"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: Teacher,
});

type Msg = { role: "user" | "assistant"; content: string };
const STARTERS = ["प्रकाश संश्लेषण आसान हिंदी में समझाओ", "द्विघात समीकरण का सूत्र और एक उदाहरण", "इस अध्याय का 5 बिंदुओं में सारांश दो", "मुझे 5 MCQ बनाकर दो"];

function Teacher() {
  const { chapter } = Route.useSearch();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [conv, setConv] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [explain, setExplain] = useState<"simple" | "board" | "deep">("simple");
  const abort = useRef<AbortController | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const convos = useQuery({ queryKey: ["convos", user?.id], queryFn: async () => (await supabase.from("ai_conversations").select("id,title,updated_at").eq("user_id", user!.id).order("updated_at", { ascending: false }).limit(20)).data ?? [] });
  const chapterQ = useQuery({ queryKey: ["chapter", chapter], enabled: !!chapter, queryFn: async () => (await supabase.from("chapters").select("title_hi").eq("id", chapter!).single()).data });

  useEffect(() => { if (msgs.length) end.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" }); }, [msgs]);

  async function open(id: string) {
    const { data } = await supabase.from("ai_messages").select("role,content").eq("conversation_id", id).order("created_at");
    setConv(id); setMsgs((data ?? []) as Msg[]);
  }

  async function send(text?: string) {
    const t = (text ?? input).trim();
    if (!t || busy) return;
    const next = [...msgs, { role: "user" as const, content: t }];
    setMsgs([...next, { role: "assistant", content: "" }]); setInput(""); setBusy(true);
    const img = image; setImage(null);
    abort.current = new AbortController();
    try {
      const r = await streamTeacher({ conversationId: conv, chapterId: chapter ?? null, messages: next, image: img, explain }, (full) => setMsgs([...next, { role: "assistant", content: full }]), abort.current.signal);
      if (r.convId) setConv(r.convId);
      qc.invalidateQueries({ queryKey: ["convos"] });
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      toast.error((e as Error).message);
      setMsgs(next.slice(0, -1)); setInput(t);
    } finally { setBusy(false); }
  }

  function speak(text: string) {
    if (!("speechSynthesis" in window)) return toast.error("इस डिवाइस पर उपलब्ध नहीं");
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[#*`>_]/g, "")); u.lang = "hi-IN"; speechSynthesis.speak(u);
  }
  function listen() {
    const SR = (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition ?? (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition;
    if (!SR) return toast.error("बोलकर लिखना इस ब्राउज़र में उपलब्ध नहीं");
    const r = new SR(); r.lang = "hi-IN";
    r.onresult = (e) => setInput((v) => (v + " " + e.results[0][0].transcript).trim());
    r.start(); toast.info("बोलिए…");
  }

  return (
    <div className="grid min-w-0 gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="hidden border-r pr-5 lg:block">
        <Button className="w-full" variant="outline" onClick={() => { setConv(null); setMsgs([]); }}><Plus /> नई बातचीत</Button>
        <div className="mt-3 space-y-1">{convos.data?.map((c) => <Button variant="ghost" key={c.id} onClick={() => open(c.id)} className={`block w-full truncate rounded-lg px-3 py-2 text-left text-sm hover:bg-muted ${conv === c.id ? "bg-primary-soft font-semibold" : ""}`}>{c.title}</Button>)}</div>
      </aside>
      <section className="teacher-workspace flex min-w-0 flex-col overflow-hidden rounded-lg border bg-card">
        <header className="flex items-center gap-2 border-b p-3 sm:gap-3 sm:p-4">
          <span className="grid h-10 w-10 place-items-center shrink-0 rounded-lg bg-primary-soft text-primary"><GraduationCap className="h-5 w-5" /></span>
          <div className="min-w-0 flex-1"><p className="font-bold">AI Teacher</p><p className="text-xs text-muted-foreground">{chapterQ.data ? `अध्याय: ${chapterQ.data.title_hi}` : "हिंदी · English · Hinglish"}</p></div>
          <Button asChild size="sm" className="h-11 w-11 px-0 sm:w-auto sm:px-3" variant="ghost" aria-label="बोलकर पढ़ें"><Link to="/voice-teacher"><Mic /><span className="hidden sm:inline">बोलकर पढ़ें</span></Link></Button>
          <Button size="icon" variant="ghost" aria-label="नई बातचीत" className="lg:hidden" onClick={() => { setConv(null); setMsgs([]); }}><Plus /></Button>
        </header>
        <div className="teacher-mode flex shrink-0 gap-1 overflow-x-auto border-b bg-muted/40 px-3 py-2" role="radiogroup" aria-label="व्याख्या का तरीका">
          {([["simple", "सरल व्याख्या"], ["board", "बोर्ड परीक्षा उत्तर"], ["deep", "गहरी अवधारणा"]] as const).map(([k, l]) => (
            <Button variant="ghost" key={k} role="radio" aria-checked={explain === k} onClick={() => setExplain(k)} className={`h-9 shrink-0 rounded-md px-3 text-xs font-semibold ${explain === k ? "bg-card text-primary shadow-card" : "text-muted-foreground"}`}>{l}</Button>
          ))}
        </div>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
          {msgs.length === 0 && (
            <div className="mx-auto max-w-lg py-5 sm:py-10">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-lg bg-primary-soft text-primary"><GraduationCap className="h-7 w-7" /></span>
              <h1 className="mt-4 text-center text-2xl font-bold text-navy">आज क्या पढ़ें?</h1>
              <p className="mt-1 text-center text-sm text-muted-foreground">आपका Bihar Board AI Teacher</p>
              <div className="mt-6 grid gap-2 sm:grid-cols-2">{STARTERS.map((s, index) => { const Icon = [BookOpen, Calculator, FileText, ListChecks][index] ?? BookOpen; return <Button key={s} variant="outline" onClick={() => send(s)} className="h-auto min-h-16 justify-start gap-3 whitespace-normal px-3 py-3 text-left font-normal"><Icon className="text-primary" /><span className="flex-1 leading-snug">{s}</span><ArrowUpRight className="text-muted-foreground" /></Button>; })}</div>
            </div>
          )}
          {msgs.map((m, i) => m.role === "user" ? (
            <div key={i} className="ml-auto max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-navy px-4 py-2.5 text-sm text-navy-foreground">{m.content}</div>
          ) : (
            <div key={i} className="max-w-[95%]">
              {m.content ? <div className="prose-note text-sm"><ReactMarkdown>{m.content}</ReactMarkdown></div> : <p className="animate-pulse text-sm text-muted-foreground">सोच रहा हूँ…</p>}
              {m.content && !busy && <Button variant="ghost" size="sm" onClick={() => speak(m.content)} className="mt-1 flex items-center gap-1 text-xs text-muted-foreground hover:text-primary"><Volume2 className="h-3 w-3" /> सुनें</Button>}
            </div>
          ))}
          <div ref={end} />
        </div>
        <p className="px-4 text-[11px] text-muted-foreground">AI गलती कर सकता है। महत्वपूर्ण बातें पाठ्यपुस्तक से जाँचें।</p>
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="shrink-0 border-t bg-muted/30 p-3">
          {image && <div className="mb-2 flex items-center gap-2 text-xs"><img src={image} alt="" className="h-12 w-12 rounded-lg object-cover" /> फ़ोटो संलग्न <Button variant="ghost" size="icon" type="button" onClick={() => setImage(null)} aria-label="हटाएँ"><X className="h-4 w-4" /></Button></div>}
          <Textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="अपना सवाल लिखें…" aria-label="अपना सवाल लिखें" rows={2} className="resize-none border-input bg-card shadow-none"
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} />
          <div className="mt-2 flex items-center gap-1">
            <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setImage(await fileToDataUrl(f)); e.target.value = ""; }} />
            <Button type="button" size="icon" variant="ghost" onClick={() => fileRef.current?.click()} aria-label="फ़ोटो जोड़ें"><ImagePlus /></Button>
            <Button type="button" size="icon" variant="ghost" onClick={listen} aria-label="बोलकर लिखें"><Mic /></Button>
            {busy ? <Button type="button" size="icon" className="ml-auto" variant="outline" onClick={() => abort.current?.abort()} aria-label="रोकें"><Square /></Button>
              : <Button type="submit" size="icon" className="ml-auto" disabled={!input.trim()} aria-label="भेजें"><Send /></Button>}
          </div>
        </form>
      </section>
    </div>
  );
}

type SpeechRecognitionLike = { lang: string; start: () => void; onresult: (e: { results: { 0: { 0: { transcript: string } } } }) => void };
