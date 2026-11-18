import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { Clock, Flag } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Card, Empty, PageHeader } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/_authenticated/mock-tests/$id")({
  head: () => ({ meta: [{"title": "टेस्ट — Bihar Board Exam Saathi"}, {"name": "description", "content": "मॉक टेस्ट दें"}, {"property": "og:title", "content": "टेस्ट — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "मॉक टेस्ट दें"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: TestRunner,
});

type Q = { id: string; question_text: string; options: string[] };

function TestRunner() {
  const { id } = Route.useParams();
  const nav = useNavigate();
  const qc = useQueryClient();
  const test = useQuery({ queryKey: ["test", id], queryFn: async () => (await supabase.from("tests").select("*").eq("id", id).single()).data });
  const qs = useQuery({
    queryKey: ["test-qs", id],
    queryFn: async () => ((await supabase.from("test_questions").select("sort_order, questions(id, question_text, options)").eq("test_id", id).order("sort_order")).data ?? []).map((r) => r.questions as unknown as Q).filter(Boolean),
  });
  const [attempt, setAttempt] = useState<string | null>(null);
  const [ends, setEnds] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [cur, setCur] = useState(0);
  const [ans, setAns] = useState<Record<string, number>>({});
  const [review, setReview] = useState<Set<string>>(new Set());
  const [confirm, setConfirm] = useState(false);
  const submitting = useRef(false);
  const KEY = `exam:${id}`;
  const submitRef = useRef<() => void>(() => {});
  // restore in-progress attempt after reload / network loss
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as { attempt: string; ends: number; ans: Record<string, number>; review: string[] } | null;
      if (saved?.attempt) { setAttempt(saved.attempt); setEnds(saved.ends); setAns(saved.ans ?? {}); setReview(new Set(saved.review ?? [])); toast.info("आपका पिछला टेस्ट वहीं से जारी है"); }
    } catch { /* ignore */ }
  }, [KEY]);
  useEffect(() => { if (attempt) localStorage.setItem(KEY, JSON.stringify({ attempt, ends, ans, review: [...review] })); }, [KEY, attempt, ends, ans, review]);

  const submit = useCallback(async () => {
    if (!attempt || submitting.current) return;
    submitting.current = true;
    const { error } = await supabase.rpc("submit_test", { _attempt_id: attempt, _answers: ans });
    if (error) {
      submitting.current = false;
      if (error.message.includes("already submitted")) { localStorage.removeItem(KEY); return nav({ to: "/results/$id", params: { id: attempt } }); }
      if (!navigator.onLine || /fetch|network/i.test(error.message)) {
        toast.error("इंटरनेट नहीं है — आपके उत्तर इस फ़ोन पर सुरक्षित हैं। नेटवर्क आते ही अपने आप सबमिट होगा।");
        window.addEventListener("online", () => submitRef.current(), { once: true });
        return;
      }
      return toast.error("सबमिट नहीं हुआ: " + error.message);
    }
    localStorage.removeItem(KEY);
    for (const key of ["progress", "readiness", "mastery", "my-attempts"]) void qc.invalidateQueries({ queryKey: [key] });
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    nav({ to: "/results/$id", params: { id: attempt } });
  }, [attempt, ans, nav, KEY, qc]);
  submitRef.current = submit;

  useEffect(() => { if (!attempt) return; const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, [attempt]);
  useEffect(() => { if (attempt && ends && now >= ends) { toast.info("समय समाप्त — टेस्ट सबमिट हो रहा है"); submit(); } }, [now, ends, attempt, submit]);

  if (test.isPending || qs.isPending) return <Skeleton className="h-60" />;
  if (!test.data) return <Empty title="टेस्ट नहीं मिला" />;
  const list = qs.data ?? [];

  if (!attempt) return (
    <div className="mx-auto max-w-lg">
      <PageHeader title={test.data.title} subtitle={test.data.description ?? undefined} />
      <Card>
        <ul className="space-y-1 text-sm">
          <li>⏱ समय: {test.data.duration_minutes} मिनट</li><li>📝 प्रश्न: {list.length}</li>
          <li>✅ सही उत्तर: +{test.data.marks_per_question}</li><li>❌ नेगेटिव: {test.data.negative_marks > 0 ? `−${test.data.negative_marks}` : "नहीं"}</li>
          <li>🔁 अधिकतम प्रयास: {test.data.max_attempts}</li>
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">समय पूरा होने पर टेस्ट अपने आप सबमिट हो जाएगा। स्कोर सर्वर पर गिना जाता है।</p>
        <Button size="lg" variant="saffron" className="mt-4 w-full" disabled={list.length === 0} onClick={async () => {
          const { data, error } = await supabase.rpc("start_test", { _test_id: id });
          if (error) return toast.error(error.message.includes("limit") ? "प्रयास सीमा पूरी हो गई" : error.message);
          document.documentElement.requestFullscreen?.().catch(() => {});
          setAttempt(data as string); setEnds(Date.now() + test.data!.duration_minutes * 60000);
        }}>टेस्ट शुरू करें</Button>
      </Card>
    </div>
  );

  const left = Math.max(0, Math.floor((ends - now) / 1000));
  const q = list[cur];
  const answered = Object.keys(ans).length;
  return (
    <div className="mx-auto max-w-3xl">
      <div className="sticky top-14 z-20 -mx-4 mb-4 flex items-center justify-between border-b bg-background/95 px-4 py-2 backdrop-blur">
        <span className="text-sm font-semibold">{cur + 1}/{list.length} · उत्तर दिए: {answered}</span>
        <span className={`flex items-center gap-1 rounded-full px-3 py-1 font-mono text-sm font-bold ${left < 60 ? "bg-destructive text-destructive-foreground" : "bg-navy text-navy-foreground"}`}><Clock className="h-4 w-4" />{String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}</span>
      </div>
      <Card>
        <p className="font-semibold">{q.question_text}</p>
        <div className="mt-3 grid gap-2">
          {q.options.map((o, i) => (
            <button key={i} onClick={() => setAns({ ...ans, [q.id]: i })} className={`flex items-center gap-3 rounded-xl border px-3 py-3 text-left text-sm ${ans[q.id] === i ? "border-primary bg-primary-soft" : "hover:border-primary/50"}`}>
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-muted text-xs font-bold">{"ABCD"[i]}</span>{o}
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="outline" disabled={cur === 0} onClick={() => setCur(cur - 1)}>पिछला</Button>
          <Button variant="ghost" onClick={() => { const n = new Set(review); n.has(q.id) ? n.delete(q.id) : n.add(q.id); setReview(n); }}><Flag className={review.has(q.id) ? "text-saffron" : ""} /> रिव्यू</Button>
          {ans[q.id] != null && <Button variant="ghost" onClick={() => { const n = { ...ans }; delete n[q.id]; setAns(n); }}>उत्तर हटाएँ</Button>}
          {cur < list.length - 1 ? <Button className="ml-auto" onClick={() => setCur(cur + 1)}>अगला</Button> : <Button className="ml-auto" variant="saffron" onClick={() => setConfirm(true)}>सबमिट</Button>}
        </div>
      </Card>
      <div className="mt-4 grid grid-cols-8 gap-1.5 sm:grid-cols-12">
        {list.map((x, i) => (
          <button key={x.id} onClick={() => setCur(i)} aria-label={`प्रश्न ${i + 1}`} className={`h-9 rounded-lg text-xs font-bold ${i === cur ? "ring-2 ring-primary" : ""} ${review.has(x.id) ? "bg-saffron text-saffron-foreground" : ans[x.id] != null ? "bg-leaf text-leaf-foreground" : "bg-muted"}`}>{i + 1}</button>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">🟩 उत्तर दिया · 🟧 रिव्यू · ⬜ बाकी</p>
      <Button variant="outline" className="mt-4 w-full" onClick={() => setConfirm(true)}>टेस्ट सबमिट करें</Button>
      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>टेस्ट सबमिट करें?</AlertDialogTitle>
            <AlertDialogDescription>आपने {answered}/{list.length} प्रश्नों के उत्तर दिए हैं। {list.length - answered} प्रश्न बाकी हैं। सबमिट के बाद बदलाव नहीं होगा।</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>वापस जाएँ</AlertDialogCancel><AlertDialogAction onClick={submit}>हाँ, सबमिट करें</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
