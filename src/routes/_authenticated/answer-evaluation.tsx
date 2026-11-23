import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Upload } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { subjectsQuery } from "@/lib/queries";
import { fileToDataUrl, streamTeacher } from "@/lib/ai/client";
import { Card, PageHeader } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ContentReportButton } from "@/components/app/ContentReportButton";

export const Route = createFileRoute("/_authenticated/answer-evaluation")({
  head: () => ({ meta: [{"title": "AI उत्तर जाँच — Bihar Board Exam Saathi"}, {"name": "description", "content": "हस्तलिखित उत्तर की फ़ोटो से फ़ीडबैक"}, {"property": "og:title", "content": "AI उत्तर जाँच — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "हस्तलिखित उत्तर की फ़ोटो से फ़ीडबैक"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: Evaluate,
});

function Evaluate() {
  const { profile, user } = useAuth();
  const subjects = useQuery(subjectsQuery(profile));
  const [subject, setSubject] = useState("");
  const [qid, setQid] = useState("");
  const [custom, setCustom] = useState("");
  const [file, setFile] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [out, setOut] = useState("");
  const [busy, setBusy] = useState(false);
  const qs = useQuery({ queryKey: ["eval-qs", subject], enabled: !!subject, queryFn: async () => (await supabase.from("questions").select("id,question_text,marks").eq("subject_id", subject).neq("qtype", "mcq").limit(100)).data ?? [] });
  const chosen = qs.data?.find((q) => q.id === qid);
  const questionText = chosen ? `${chosen.question_text} (${chosen.marks} अंक)` : custom.trim();

  async function run() {
    if (!questionText) return toast.error("प्रश्न चुनें या लिखें");
    if (!file && typed.trim().length < 20) return toast.error("उत्तर लिखें (कम से कम 20 अक्षर) या फ़ोटो/PDF अपलोड करें");
    setBusy(true); setOut("");
    try {
      const r = await streamTeacher({ mode: "evaluate", question: questionText, image: file, messages: [{ role: "user", content: typed.trim() ? `मेरा टाइप किया उत्तर:\n${typed.trim().slice(0, 3800)}` : "कृपया मेरे उत्तर का मूल्यांकन करें।" }] }, setOut);
      if (r.text.length < 20) toast.error("उत्तर पढ़ा नहीं जा सका");
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  }

  async function flag() {
    const { error } = await supabase.from("support_tickets").insert({ user_id: user!.id, category: "ai_feedback", subject: "AI मूल्यांकन की समीक्षा", message: `प्रश्न: ${questionText}\n\nAI फ़ीडबैक:\n${out.slice(0, 3000)}` });
    error ? toast.error(error.message) : toast.success("शिक्षक समीक्षा के लिए भेजा गया");
  }

  const sel = "mt-1 h-11 w-full rounded-xl border bg-card px-3 text-sm";
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <PageHeader title="उत्तर लेखन लैब" subtitle="अपने लिखे उत्तर की फ़ोटो भेजें और सुधार के सुझाव पाएँ" />
      <Card className="space-y-4">
        <div><label className="text-sm font-medium">1. कक्षा</label><p className="text-sm text-muted-foreground">कक्षा {profile?.class_level}</p></div>
        <div><label className="text-sm font-medium" htmlFor="es">2. विषय</label><select id="es" className={sel} value={subject} onChange={(e) => { setSubject(e.target.value); setQid(""); }}><option value="">विषय चुनें</option>{subjects.data?.map((s) => <option key={s.id} value={s.id}>{s.name_hi}</option>)}</select></div>
        <div><label className="text-sm font-medium" htmlFor="eq">3. प्रश्न</label>
          <select id="eq" className={sel} value={qid} onChange={(e) => setQid(e.target.value)} disabled={!subject}><option value="">सूची से चुनें (या नीचे लिखें)</option>{qs.data?.map((q) => <option key={q.id} value={q.id}>{q.question_text.slice(0, 80)}</option>)}</select>
          {!qid && <Textarea className="mt-2" placeholder="या अपना प्रश्न लिखें…" value={custom} onChange={(e) => setCustom(e.target.value)} rows={2} />}
        </div>
        <div><label className="text-sm font-medium" htmlFor="ty">4. उत्तर यहाँ लिखें</label>
          <Textarea id="ty" className="mt-1" rows={6} maxLength={3800} placeholder="अपना उत्तर टाइप करें… (या नीचे फ़ोटो/PDF दें)" value={typed} onChange={(e) => setTyped(e.target.value)} /></div>
        <div><label className="text-sm font-medium">या उत्तर की फ़ोटो / PDF</label>
          <label className="mt-1 flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed p-6 text-sm text-muted-foreground hover:border-primary">
            {file && !file.startsWith("data:application/pdf") ? <img src={file} alt="उत्तर" className="max-h-48 rounded-lg" /> : <Upload className="h-6 w-6" />}
            {file ? "बदलने के लिए टैप करें" : "फ़ोटो लें या फ़ाइल चुनें"}
            <input type="file" accept="image/*,application/pdf" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; if (f.size > 5e6) return toast.error("5MB से छोटी फ़ाइल चुनें"); setFile(await fileToDataUrl(f)); }} />
          </label>
        </div>
        <Button size="lg" variant="saffron" className="w-full" disabled={busy} onClick={run}>{busy ? "जाँच हो रही है…" : "उत्तर जाँचें"}</Button>
      </Card>
      {out && (
        <Card>
          <p className="mb-3 rounded-xl bg-saffron-soft p-3 text-xs font-semibold">⚠️ AI द्वारा दिया गया स्कोर केवल सांकेतिक है, आधिकारिक बोर्ड अंक नहीं।</p>
          <div className="prose-note text-sm"><ReactMarkdown>{out}</ReactMarkdown></div>
          {!busy && <Button variant="outline" size="sm" className="mt-4" onClick={flag}>शिक्षक से समीक्षा करवाएँ</Button>}
          {!busy && <ContentReportButton contentType="ai" excerpt={`प्रश्न: ${questionText}\n${out}`} label="Report answer" />}
        </Card>
      )}
    </div>
  );
}
