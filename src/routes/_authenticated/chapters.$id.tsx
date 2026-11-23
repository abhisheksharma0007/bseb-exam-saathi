import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Bot, CheckCircle2, Clock, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Q_COLS, type QuestionRow } from "@/lib/queries";
import { Card, Empty, PageHeader, SourceBadge } from "@/components/app/ui";
import { McqCard } from "@/components/app/McqCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ContentReportButton } from "@/components/app/ContentReportButton";

export const Route = createFileRoute("/_authenticated/chapters/$id")({
  head: () => ({ meta: [{"title": "अध्याय — Bihar Board Exam Saathi"}, {"name": "description", "content": "नोट्स, प्रश्न, अभ्यास, फ़्लैशकार्ड और टेस्ट"}, {"property": "og:title", "content": "अध्याय — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "नोट्स, प्रश्न, अभ्यास, फ़्लैशकार्ड और टेस्ट"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: Chapter,
});

const NOTE_KIND: Record<string, string> = { detailed: "विस्तृत नोट्स", revision: "रिविज़न नोट्स", definitions: "परिभाषाएँ", formulas: "सूत्र", key_facts: "मुख्य तथ्य" };

function Chapter() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const qc = useQueryClient();
  const ch = useQuery({ queryKey: ["chapter", id], queryFn: async () => (await supabase.from("chapters").select("*, subjects(name_hi)").eq("id", id).single()).data });
  const notes = useQuery({ queryKey: ["notes", id], queryFn: async () => (await supabase.from("notes").select("*").eq("chapter_id", id).order("created_at")).data ?? [] });
  const qs = useQuery({ queryKey: ["chapter-qs", id], queryFn: async () => ((await supabase.from("questions").select(Q_COLS).eq("chapter_id", id).order("created_at")).data ?? []) as QuestionRow[] });
  const cards = useQuery({ queryKey: ["flash", id], queryFn: async () => (await supabase.from("flashcards").select("*").eq("chapter_id", id)).data ?? [] });
  const tests = useQuery({ queryKey: ["ch-tests", ch.data?.subject_id], enabled: !!ch.data, queryFn: async () => (await supabase.from("tests").select("id,title,duration_minutes").eq("subject_id", ch.data!.subject_id).eq("test_type", "chapter")).data ?? [] });
  const prog = useQuery({ queryKey: ["cp", id, user?.id], queryFn: async () => (await supabase.from("chapter_progress").select("*").eq("user_id", user!.id).eq("chapter_id", id).maybeSingle()).data });

  useEffect(() => {
    if (!user) return;
    supabase.from("chapter_progress").upsert({ user_id: user.id, chapter_id: id, last_studied_at: new Date().toISOString(), completed: prog.data?.completed ?? false }).then(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user, prog.isFetched]);

  if (ch.isPending) return <Skeleton className="h-60 rounded-2xl" />;
  if (!ch.data) return <Empty title="अध्याय नहीं मिला" />;
  const mcqs = (qs.data ?? []).filter((q) => q.qtype === "mcq");
  const subj = (qs.data ?? []).filter((q) => q.qtype !== "mcq");

  async function markDone() {
    await supabase.from("chapter_progress").upsert({ user_id: user!.id, chapter_id: id, completed: !prog.data?.completed, last_studied_at: new Date().toISOString() });
    qc.invalidateQueries({ queryKey: ["cp", id] }); qc.invalidateQueries({ queryKey: ["progress"] });
    toast.success(prog.data?.completed ? "अधूरा मार्क किया" : "अध्याय पूरा! 🎉");
  }

  return (
    <div>
      <p className="text-sm text-muted-foreground">{(ch.data.subjects as { name_hi: string } | null)?.name_hi}</p>
      <PageHeader title={ch.data.title_hi} subtitle={ch.data.title_en ?? undefined}
        action={<Button size="sm" variant={prog.data?.completed ? "leaf" : "outline"} onClick={markDone}><CheckCircle2 /> {prog.data?.completed ? "पूरा हुआ" : "पूरा मार्क करें"}</Button>} />
      {ch.data.is_demo && <p className="mb-4 rounded-xl bg-saffron-soft p-3 text-sm">यह डेमो अध्याय है — केवल प्लेटफ़ॉर्म दिखाने के लिए, आधिकारिक पाठ्यक्रम नहीं।</p>}
      <Tabs defaultValue="overview">
        <TabsList className="flex h-auto w-full justify-start gap-1 overflow-x-auto bg-muted p-1">
          {[["overview", "ओवरव्यू"], ["notes", "नोट्स"], ["important", "महत्वपूर्ण प्रश्न"], ["practice", "अभ्यास"], ["flash", "फ़्लैशकार्ड"], ["test", "टेस्ट"], ["ai", "AI से पूछें"]].map(([v, l]) => <TabsTrigger key={v} value={v} className="shrink-0">{l}</TabsTrigger>)}
        </TabsList>
        <TabsContent value="overview" className="mt-4 space-y-3">
          <Card><p className="flex items-center gap-2 text-sm text-muted-foreground"><Clock className="h-4 w-4" /> अनुमानित समय: {ch.data.estimated_minutes} मिनट</p>
            <div className="prose-note mt-3"><ReactMarkdown>{ch.data.overview ?? "परिचय जल्द जोड़ा जाएगा।"}</ReactMarkdown></div>
            {ch.data.objectives && <><h3 className="mt-4 font-bold">सीखने के लक्ष्य</h3><div className="prose-note"><ReactMarkdown>{ch.data.objectives}</ReactMarkdown></div></>}
            {ch.data.source_reference && <p className="mt-3 text-xs text-muted-foreground">स्रोत: {ch.data.source_reference}</p>}
          </Card>
        </TabsContent>
        <TabsContent value="notes" className="mt-4 space-y-3">
          {(notes.data ?? []).length === 0 ? <Empty title="नोट्स जल्द आएँगे" /> : notes.data!.map((n) => (
            <Card key={n.id}>
              <div className="flex items-center gap-2"><span className="rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary">{NOTE_KIND[n.kind]}</span><h2 className="font-bold">{n.title}</h2></div>
              <div className="prose-note mt-2"><ReactMarkdown>{n.body}</ReactMarkdown></div>
              {n.pdf_url && <a href={n.pdf_url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-primary underline">PDF डाउनलोड करें</a>}
              <div className="mt-3"><ContentReportButton contentType="note" contentId={n.id} /></div>
            </Card>
          ))}
        </TabsContent>
        <TabsContent value="important" className="mt-4 space-y-3">
          {subj.length === 0 ? <Empty title="महत्वपूर्ण प्रश्न जल्द आएँगे" /> : subj.map((q) => (
            <Card key={q.id}>
              <div className="flex flex-wrap gap-2"><SourceBadge type={q.source_type} year={q.year} reference={q.source_reference} />{q.is_vvi && <span className="rounded-full bg-saffron px-2 py-0.5 text-[11px] font-bold text-saffron-foreground">VVI</span>}<span className="text-[11px] text-muted-foreground">{q.qtype === "short" ? "लघु उत्तरीय" : "दीर्घ उत्तरीय"} · {q.marks} अंक</span></div>
              <p className="mt-2 font-semibold">{q.question_text}</p>
              {q.model_answer && <details className="mt-2 text-sm"><summary className="cursor-pointer text-primary">आदर्श उत्तर देखें</summary><div className="prose-note mt-2"><ReactMarkdown>{q.model_answer}</ReactMarkdown></div></details>}
            </Card>
          ))}
        </TabsContent>
        <TabsContent value="practice" className="mt-4 space-y-3">
          {mcqs.length === 0 ? <Empty title="MCQ जल्द आएँगे" /> : mcqs.map((q, i) => <McqCard key={q.id} q={q} index={i} />)}
        </TabsContent>
        <TabsContent value="flash" className="mt-4"><Flashcards cards={cards.data ?? []} /></TabsContent>
        <TabsContent value="test" className="mt-4 space-y-2">
          {(tests.data ?? []).length === 0 ? <Empty title="इस अध्याय का टेस्ट नहीं" /> : tests.data!.map((t) => <Link key={t.id} to="/mock-tests/$id" params={{ id: t.id }} className="block rounded-2xl border bg-card p-4 font-semibold shadow-card">{t.title} · {t.duration_minutes} मिनट →</Link>)}
        </TabsContent>
        <TabsContent value="ai" className="mt-4">
          <Card className="text-center">
            <Bot className="mx-auto h-10 w-10 text-primary" />
            <p className="mt-2 font-semibold">इस अध्याय के बारे में AI Teacher से पूछें</p>
            <p className="text-sm text-muted-foreground">सारांश, आसान हिंदी में उदाहरण या कठिन कॉन्सेप्ट।</p>
            <Button asChild className="mt-4"><Link to="/ai-teacher" search={{ chapter: id }}>AI Teacher खोलें</Link></Button>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Flashcards({ cards }: { cards: { id: string; front: string; back: string }[] }) {
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [hard, setHard] = useState<Set<string>>(new Set());
  const [onlyHard, setOnlyHard] = useState(false);
  const list = onlyHard ? cards.filter((c) => hard.has(c.id)) : cards;
  if (cards.length === 0) return <Empty title="फ़्लैशकार्ड जल्द आएँगे" />;
  if (list.length === 0) return <div><Empty title="कोई कठिन कार्ड नहीं" /><Button variant="outline" className="mt-3" onClick={() => setOnlyHard(false)}>सभी कार्ड</Button></div>;
  const c = list[i % list.length];
  return (
    <div className="mx-auto max-w-md">
      <button className="flip-card block h-56 w-full" data-flipped={flip} onClick={() => setFlip(!flip)} aria-label="कार्ड पलटें">
        <div className="flip-inner relative h-full w-full">
          <div className="flip-face absolute inset-0 grid place-items-center rounded-3xl bg-navy p-6 text-lg font-bold text-navy-foreground shadow-lift">{c.front}</div>
          <div className="flip-face flip-back absolute inset-0 grid place-items-center rounded-3xl bg-saffron-soft p-6 text-lg font-bold shadow-lift">{c.back}</div>
        </div>
      </button>
      <p className="mt-2 text-center text-xs text-muted-foreground">{(i % list.length) + 1}/{list.length} · टैप करके पलटें</p>
      <div className="mt-3 flex justify-center gap-2">
        <Button variant="outline" onClick={() => { const n = new Set(hard); n.has(c.id) ? n.delete(c.id) : n.add(c.id); setHard(n); }}>{hard.has(c.id) ? "कठिन ✓" : "कठिन मार्क करें"}</Button>
        <Button onClick={() => { setFlip(false); setI(i + 1); }}>अगला</Button>
        <Button variant="ghost" onClick={() => { setOnlyHard(!onlyHard); setI(0); }}><RotateCcw /> {onlyHard ? "सभी" : "रिविज़न"}</Button>
      </div>
    </div>
  );
}
