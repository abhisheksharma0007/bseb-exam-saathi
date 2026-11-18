import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { audit } from "@/lib/admin";
import { testAiConfig } from "@/lib/ai/admin.functions";
import { Card, PageHeader } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/_authenticated/admin/ai")({ head: () => ({ meta: [{"title": "AI कंट्रोल सेंटर — Bihar Board Exam Saathi Admin"}, {"name": "description", "content": "AI Teacher की सेटिंग और उपयोग का प्रबंधन।"}, {"property": "og:title", "content": "AI कंट्रोल सेंटर — Bihar Board Exam Saathi Admin"}, {"property": "og:description", "content": "AI Teacher की सेटिंग और उपयोग का प्रबंधन।"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}, {"name": "robots", "content": "noindex"}] }), component: AiControl });

const MODELS = ["google/gemini-3-flash-preview", "google/gemini-3.1-flash-lite", "google/gemini-3.8-flash", "google/gemini-3.1-pro-preview", "openai/gpt-5.4-mini", "openai/gpt-5.4"];

function AiControl() {
  const qc = useQueryClient();
  const test = useServerFn(testAiConfig);
  const settings = useQuery({ queryKey: ["ai-settings"], queryFn: async () => (await supabase.from("app_settings").select("value").eq("key", "ai").single()).data?.value as Record<string, unknown> });
  const [f, setF] = useState<Record<string, unknown>>({});
  const [out, setOut] = useState<string>("");
  useEffect(() => { if (settings.data) setF(settings.data); }, [settings.data]);
  const usage = useQuery({ queryKey: ["ai-usage"], queryFn: async () => {
    const since = new Date(Date.now() - 30 * 864e5).toISOString();
    const { data } = await supabase.from("ai_usage_logs").select("feature, model, input_tokens, output_tokens, status, error, created_at").gte("created_at", since).order("created_at", { ascending: false }).limit(5000);
    return data ?? [];
  } });
  const { data: plans } = useQuery({ queryKey: ["plans-all"], queryFn: async () => (await supabase.from("plans").select("*").order("sort_order")).data ?? [] });

  async function save() {
    const { error } = await supabase.from("app_settings").upsert({ key: "ai", value: f as never, updated_at: new Date().toISOString() });
    if (error) return toast.error(error.message);
    await audit("update_ai_settings", "app_settings", "ai", { model: f.model, enabled: f.enabled }); qc.invalidateQueries({ queryKey: ["ai-settings"] }); toast.success("सेव हुआ");
  }
  const u = usage.data ?? [];
  const tokens = u.reduce((s, r) => s + (r.input_tokens ?? 0) + (r.output_tokens ?? 0), 0);
  const byFeature = u.reduce<Record<string, number>>((m, r) => ((m[r.feature] = (m[r.feature] ?? 0) + 1), m), {});
  const errors = u.filter((r) => r.status === "error").slice(0, 10);

  return (
    <div className="space-y-4">
      <PageHeader title="AI कंट्रोल सेंटर" subtitle="AI कॉल Lovable AI के ज़रिए सर्वर पर होती हैं; कोई API key ब्राउज़र में नहीं जाती।" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-3 text-sm">
          <div className="flex items-center gap-3"><Switch checked={f.enabled !== false} onCheckedChange={(v) => setF({ ...f, enabled: v })} id="en" /><label htmlFor="en" className="font-semibold">AI Teacher और उत्तर जाँच चालू</label></div>
          <label className="block">मॉडल (OCR/इमेज के लिए इमेज-सक्षम मॉडल चुनें)
            <Input list="models" value={String(f.model ?? "")} onChange={(e) => setF({ ...f, model: e.target.value })} className="mt-1" />
            <datalist id="models">{MODELS.map((m) => <option key={m} value={m} />)}</datalist></label>
          <label className="block">API endpoint<Input value="https://ai.gateway.lovable.dev/v1 (Lovable AI)" disabled className="mt-1" /></label>
          <label className="block">अधिकतम इमेज साइज़ (MB)<Input type="number" value={String(f.max_image_mb ?? 5)} onChange={(e) => setF({ ...f, max_image_mb: Number(e.target.value) })} className="mt-1" /></label>
          <label className="block">सिस्टम प्रॉम्प्ट<Textarea rows={8} value={String(f.system_prompt ?? "")} onChange={(e) => setF({ ...f, system_prompt: e.target.value })} className="mt-1" /></label>
          <p className="text-xs text-muted-foreground">वाणी: ब्राउज़र का Text-to-Speech और Speech-to-Text उपयोग होता है।</p>
          <div className="flex gap-2"><Button onClick={save}>सेव करें</Button>
            <Button variant="outline" onClick={async () => { setOut("जाँच हो रही है…"); const r = await test({ data: { model: String(f.model), prompt: "एक वाक्य में बताइए कि आप कौन हैं।" } }).catch((e) => ({ ok: false, text: String(e.message), ms: 0 })); setOut(`${r.ok ? "✅" : "❌"} ${r.ms}ms\n${r.text}`); }}>कॉन्फ़िग टेस्ट करें</Button></div>
          {out && <pre className="whitespace-pre-wrap rounded-lg bg-muted p-3 text-xs">{out}</pre>}
        </Card>
        <div className="space-y-4">
          <Card className="text-sm">
            <h2 className="font-bold">उपयोग (30 दिन)</h2>
            <p className="mt-2">अनुरोध: <strong>{u.length}</strong> · टोकन: <strong>{tokens.toLocaleString("en-IN")}</strong> · त्रुटियाँ: <strong>{errors.length}</strong></p>
            <div className="mt-2 space-y-1">{Object.entries(byFeature).map(([k, v]) => <p key={k} className="flex justify-between"><span>{k}</span><span>{v}</span></p>)}</div>
            <p className="mt-2 text-xs text-muted-foreground">अनुमानित लागत workspace क्रेडिट में कटती है — Settings → Plans & credits में देखें।</p>
          </Card>
          <Card className="text-sm"><h2 className="font-bold">दैनिक छात्र सीमा</h2><p className="text-xs text-muted-foreground">प्लान के अनुसार — “सब्सक्रिप्शन” पेज पर बदलें।</p>{plans?.map((p) => <p key={p.id} className="flex justify-between"><span>{p.name}</span><span>{p.daily_ai_limit}/दिन</span></p>)}</Card>
          <Card className="text-sm"><h2 className="font-bold">हाल की त्रुटियाँ</h2>{errors.length === 0 ? <p className="text-muted-foreground">कोई नहीं 🎉</p> : errors.map((e, i) => <p key={i} className="border-t py-1 text-xs"><span className="text-muted-foreground">{new Date(e.created_at).toLocaleString("hi-IN")}</span> {e.error}</p>)}</Card>
        </div>
      </div>
    </div>
  );
}
