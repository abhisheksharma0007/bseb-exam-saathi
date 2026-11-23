import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, Mic, Repeat, Square, Turtle } from "lucide-react";
import { toast } from "sonner";
import { streamTeacher } from "@/lib/ai/client";
import { Button } from "@/components/ui/button";
import { ContentReportButton } from "@/components/app/ContentReportButton";

export const Route = createFileRoute("/_authenticated/voice-teacher")({
  head: () => ({ meta: [{"title": "Voice Teacher — बोलकर पढ़ें — Bihar Board Exam Saathi"}, {"name": "description", "content": "हिंदी, English या Hinglish में बोलकर सवाल पूछें और जवाब सुनें"}, {"property": "og:title", "content": "Voice Teacher — बोलकर पढ़ें — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "हिंदी, English या Hinglish में बोलकर सवाल पूछें और जवाब सुनें"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: Voice,
});

type Rec = { lang: string; interimResults: boolean; continuous: boolean; start: () => void; stop: () => void; abort: () => void; onresult: ((e: { results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }> }) => void) | null; onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null };
type Msg = { role: "user" | "assistant"; content: string };
const clean = (t: string) => t.replace(/[#*`>_|]/g, "").replace(/\$/g, "");

function Voice() {
  const [supported, setSupported] = useState<{ stt: boolean; tts: boolean } | null>(null);
  const [lang, setLang] = useState<"hi-IN" | "en-IN">("hi-IN");
  const [slow, setSlow] = useState(false);
  const [state, setState] = useState<"idle" | "listening" | "thinking" | "speaking">("idle");
  const [heard, setHeard] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const rec = useRef<Rec | null>(null);
  const ab = useRef<AbortController | null>(null);

  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
    setSupported({ stt: !!(w.SpeechRecognition ?? w.webkitSpeechRecognition), tts: "speechSynthesis" in window });
    return () => { rec.current?.abort(); ab.current?.abort(); if ("speechSynthesis" in window) speechSynthesis.cancel(); };
  }, []);

  function speak(text: string) {
    if (!("speechSynthesis" in window)) return setState("idle");
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(clean(text)); u.lang = lang; u.rate = slow ? 0.75 : 1;
    const v = speechSynthesis.getVoices().find((x) => x.lang === lang); if (v) u.voice = v;
    u.onend = () => setState("idle"); u.onerror = () => setState("idle");
    setState("speaking"); speechSynthesis.speak(u);
  }

  async function ask(text: string, history: Msg[]) {
    const next = [...history, { role: "user" as const, content: text }];
    setMsgs([...next, { role: "assistant", content: "" }]); setState("thinking");
    ab.current = new AbortController();
    try {
      const r = await streamTeacher({ messages: [...next.slice(0, -1), { role: "user", content: `${text}\n\n(यह बोलकर पूछा गया है — छोटे, बोलने योग्य वाक्यों में उत्तर दें, टेबल/जटिल सूत्र-चिह्न न लिखें, 120 शब्दों के अंदर।)` }] }, (t) => setMsgs([...next, { role: "assistant", content: t }]), ab.current.signal);
      speak(r.text);
    } catch (e) { if ((e as Error).name !== "AbortError") toast.error((e as Error).message); setState("idle"); setMsgs(next); }
  }

  function listen() {
    // interrupt any ongoing speech/answer
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    ab.current?.abort();
    if (state === "listening") { rec.current?.stop(); return; }
    const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    const SR = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!SR) return;
    const r = new SR(); r.lang = lang; r.interimResults = true; r.continuous = false;
    let final = "";
    r.onresult = (e) => { let s = ""; for (let i = 0; i < e.results.length; i++) { s += e.results[i][0].transcript; if (e.results[i].isFinal) final = s; } setHeard(s); };
    r.onerror = (e) => { if (e.error === "not-allowed") toast.error("माइक की अनुमति दें"); else if (e.error !== "aborted" && e.error !== "no-speech") toast.error("आवाज़ समझ नहीं आई"); };
    r.onend = () => { rec.current = null; const t = (final || "").trim(); setHeard(""); if (t) ask(t, msgs.filter((m) => m.content)); else setState("idle"); };
    rec.current = r; setHeard(""); setState("listening"); r.start();
  }

  const lastA = [...msgs].reverse().find((m) => m.role === "assistant" && m.content);
  const label = { idle: "बोलने के लिए टैप करें", listening: "सुन रहा हूँ… रुकने पर भेज दूँगा", thinking: "सोच रहा हूँ…", speaking: "बोल रहा हूँ — बीच में बोलने के लिए टैप करें" }[state];

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-navy text-navy-foreground">
      <header className="flex items-center gap-2 p-3">
        <Button asChild variant="ghost" size="icon" className="text-navy-foreground"><Link to="/ai-teacher" aria-label="वापस"><ArrowLeft /></Link></Button>
        <p className="flex-1 font-bold">Voice Teacher</p>
        <div className="flex rounded-full bg-navy-foreground/10 p-0.5 text-xs" role="radiogroup" aria-label="भाषा">
          {(["hi-IN", "en-IN"] as const).map((l) => <button key={l} role="radio" aria-checked={lang === l} onClick={() => setLang(l)} className={`rounded-full px-3 py-1 font-semibold ${lang === l ? "bg-saffron text-saffron-foreground" : ""}`}>{l === "hi-IN" ? "हिंदी/Hinglish" : "English"}</button>)}
        </div>
      </header>
      {supported && !supported.stt ? (
        <div className="m-auto max-w-sm p-6 text-center"><p className="text-lg font-bold">इस ब्राउज़र में बोलकर पूछना उपलब्ध नहीं</p><p className="mt-2 text-sm opacity-80">Android पर Chrome में खोलें। तब तक आप <Link to="/ai-teacher" className="underline">AI Teacher</Link> में टाइप करके पूछ सकते हैं।</p></div>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto px-5 pb-4">
            {msgs.length === 0 && <p className="mt-10 text-center text-sm opacity-80">उदाहरण: "न्यूटन का दूसरा नियम आसान भाषा में समझाओ"</p>}
            {msgs.filter((m) => m.role === "user").slice(-1).map((m, i) => <p key={i} className="mt-4 text-sm opacity-70">आपने पूछा: {m.content}</p>)}
            {lastA && <div className="prose-note mt-3 rounded-2xl bg-card p-4 text-sm text-card-foreground"><ReactMarkdown>{lastA.content}</ReactMarkdown>{state !== "thinking" && <ContentReportButton contentType="ai" excerpt={lastA.content} label="Report answer" />}</div>}
            {heard && <p className="mt-4 text-center text-lg font-semibold">"{heard}"</p>}
          </div>
          <div className="flex flex-col items-center gap-4 pb-10 pt-4" style={{ paddingBottom: "max(2.5rem, env(safe-area-inset-bottom))" }}>
            <p className="text-sm opacity-85" aria-live="polite">{label}</p>
            <button onClick={listen} disabled={state === "thinking"} aria-label={state === "listening" ? "रोकें" : "बोलें"}
              className={`grid h-24 w-24 place-items-center rounded-full bg-saffron text-saffron-foreground shadow-lg transition ${state === "listening" ? "scale-110 animate-pulse" : ""} disabled:opacity-60`}>
              {state === "listening" ? <Square className="h-9 w-9" /> : <Mic className="h-10 w-10" />}
            </button>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="border-navy-foreground/30 bg-transparent text-navy-foreground" disabled={!lastA || !supported?.tts} onClick={() => lastA && speak(lastA.content)}><Repeat /> दोहराएँ</Button>
              <Button variant="outline" size="sm" aria-pressed={slow} className={`border-navy-foreground/30 text-navy-foreground ${slow ? "bg-navy-foreground/20" : "bg-transparent"}`} onClick={() => setSlow((v) => !v)}><Turtle /> धीरे बोलें</Button>
              {(state === "speaking" || state === "thinking") && <Button variant="outline" size="sm" className="border-navy-foreground/30 bg-transparent text-navy-foreground" onClick={() => { speechSynthesis.cancel(); ab.current?.abort(); setState("idle"); }}><Square /> रोकें</Button>}
            </div>
            {supported && !supported.tts && <p className="text-xs opacity-70">इस डिवाइस पर आवाज़ में जवाब उपलब्ध नहीं — जवाब ऊपर पढ़ें।</p>}
          </div>
        </>
      )}
    </div>
  );
}
