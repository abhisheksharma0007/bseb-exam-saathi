import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { audit } from "@/lib/admin";
import { Card, PageHeader } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/_authenticated/admin/plans")({ head: () => ({ meta: [{"title": "प्लान प्रबंधन — Bihar Board Exam Saathi Admin"}, {"name": "description", "content": "प्लान, कीमत और उपयोग सीमा का प्रबंधन।"}, {"property": "og:title", "content": "प्लान प्रबंधन — Bihar Board Exam Saathi Admin"}, {"property": "og:description", "content": "प्लान, कीमत और उपयोग सीमा का प्रबंधन।"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}, {"name": "robots", "content": "noindex"}] }), component: Plans });

function Plans() {
  const qc = useQueryClient();
  const plans = useQuery({ queryKey: ["plans-all"], queryFn: async () => (await supabase.from("plans").select("*").order("sort_order")).data ?? [] });
  const subs = useQuery({ queryKey: ["adm-subs"], queryFn: async () => (await supabase.from("subscriptions").select("*, plans(name)").order("created_at", { ascending: false }).limit(50)).data ?? [] });
  const ads = useQuery({ queryKey: ["ads-setting"], queryFn: async () => (await supabase.from("app_settings").select("value").eq("key", "ads").maybeSingle()).data?.value as { enabled?: boolean } | undefined });
  async function save(id: string, form: HTMLFormElement) {
    const d = new FormData(form);
    const row = { name: String(d.get("name")), price_inr: Number(d.get("price")), validity_days: d.get("validity") ? Number(d.get("validity")) : null, daily_ai_limit: Number(d.get("ai")), daily_mcq_limit: d.get("mcq") ? Number(d.get("mcq")) : null, features: String(d.get("features")).split("\n").map((x) => x.trim()).filter(Boolean) };
    if (row.price_inr < 0 || row.daily_ai_limit < 0) return toast.error("मान गलत हैं");
    const { error } = await supabase.from("plans").update(row).eq("id", id);
    if (error) return toast.error(error.message);
    await audit("update_plan", "plans", id, row); qc.invalidateQueries({ queryKey: ["plans-all"] }); qc.invalidateQueries({ queryKey: ["plans"] }); toast.success("सेव हुआ");
  }
  return (
    <div className="space-y-4">
      <PageHeader title="सब्सक्रिप्शन और प्लान" subtitle="कीमतें केवल यहीं से बदलती हैं। ऑनलाइन भुगतान गेटवे अभी जुड़ा नहीं है — प्लान छात्र प्रबंधन से मैन्युअली दिए जा सकते हैं।"
        action={<Button size="sm" onClick={async () => { const code = prompt("प्लान कोड (जैसे premium_quarterly)"); if (code) { await supabase.from("plans").insert({ code, name: code, price_inr: 0, sort_order: 10 }); qc.invalidateQueries({ queryKey: ["plans-all"] }); } }}><Plus /> प्लान</Button>} />
      <div className="grid gap-4 lg:grid-cols-3">{plans.data?.map((p) => (
        <Card key={p.id}>
          <form className="space-y-2 text-sm" onSubmit={(e) => { e.preventDefault(); save(p.id, e.currentTarget); }}>
            <div className="flex items-center justify-between"><code className="text-xs">{p.code}</code><Switch checked={p.is_active} onCheckedChange={async (v) => { await supabase.from("plans").update({ is_active: v }).eq("id", p.id); qc.invalidateQueries({ queryKey: ["plans-all"] }); }} aria-label="सक्रिय" /></div>
            <label className="block">नाम<Input name="name" defaultValue={p.name} /></label>
            <div className="grid grid-cols-2 gap-2"><label>कीमत ₹<Input name="price" type="number" defaultValue={p.price_inr} /></label><label>वैधता (दिन)<Input name="validity" type="number" defaultValue={p.validity_days ?? ""} /></label>
              <label>AI/दिन<Input name="ai" type="number" defaultValue={p.daily_ai_limit} /></label><label>MCQ/दिन<Input name="mcq" type="number" placeholder="असीमित" defaultValue={p.daily_mcq_limit ?? ""} /></label></div>
            <label className="block">सुविधाएँ (हर लाइन एक)<Textarea name="features" rows={5} defaultValue={((p.features as string[]) ?? []).join("\n")} /></label>
            <Button type="submit" size="sm">सेव</Button>
          </form>
        </Card>))}</div>
      <Card className="flex items-center gap-3 text-sm"><Switch checked={!!ads.data?.enabled} onCheckedChange={async (v) => { await supabase.from("app_settings").upsert({ key: "ads", value: { enabled: v } }); await audit("toggle_ads", "app_settings", "ads", { enabled: v }); qc.invalidateQueries({ queryKey: ["ads-setting"] }); }} id="ads" /><label htmlFor="ads"><strong>विज्ञापन</strong> — टेस्ट और AI बातचीत के दौरान कभी नहीं दिखेंगे (विज्ञापन नेटवर्क अभी जुड़ा नहीं है)।</label></Card>
      <Card className="text-sm"><h2 className="font-bold">हाल के सब्सक्रिप्शन</h2>{subs.data?.length === 0 ? <p className="text-muted-foreground">कोई नहीं</p> : subs.data?.map((s) => <p key={s.id} className="flex justify-between border-t py-1"><span>{(s.plans as { name: string } | null)?.name} · {s.user_id.slice(0, 8)}</span><span>{s.status}</span></p>)}
        <p className="mt-2 text-xs text-muted-foreground">भुगतान इतिहास: भुगतान गेटवे जुड़ने के बाद यहाँ दिखेगा।</p></Card>
    </div>
  );
}
