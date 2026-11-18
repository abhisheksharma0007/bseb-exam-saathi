import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { audit, STATUSES } from "@/lib/admin";
import { STATUS_LABEL } from "@/lib/labels";
import { Card, PageHeader } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";

export const Route = createFileRoute("/_authenticated/admin/announcements")({ head: () => ({ meta: [{"title": "घोषणा प्रबंधन — Bihar Board Exam Saathi Admin"}, {"name": "description", "content": "छात्रों के लिए घोषणाएँ और सूचनाएँ।"}, {"property": "og:title", "content": "घोषणा प्रबंधन — Bihar Board Exam Saathi Admin"}, {"property": "og:description", "content": "छात्रों के लिए घोषणाएँ और सूचनाएँ।"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}, {"name": "robots", "content": "noindex"}] }), component: Ann });
const sel = "h-9 rounded-lg border bg-card px-2 text-sm";
const empty = { title: "", body: "", category: "platform", target_class: "", target_stream: "", target_medium: "", source_url: "", is_official: false, status: "published", publish_at: "" };

function Ann() {
  const qc = useQueryClient();
  const [f, setF] = useState<Record<string, unknown>>(empty);
  const list = useQuery({ queryKey: ["adm-ann"], queryFn: async () => (await supabase.from("announcements").select("*").order("created_at", { ascending: false })).data ?? [] });
  const s = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  async function save() {
    if (!String(f.title).trim() || !String(f.body).trim()) return toast.error("शीर्षक और संदेश ज़रूरी");
    const official = f.is_official || f.category === "exam";
    if (official && !String(f.source_url).trim()) return toast.error("आधिकारिक/परीक्षा सूचना के लिए स्रोत लिंक ज़रूरी है");
    const row = { title: String(f.title), body: String(f.body), category: String(f.category), target_class: f.target_class ? Number(f.target_class) : null, target_stream: (f.target_stream as string) || null, target_medium: (f.target_medium as string) || null, source_url: (f.source_url as string) || null, is_official: !!official, status: f.status as never, publish_at: f.publish_at ? new Date(f.publish_at as string).toISOString() : new Date().toISOString() };
    const { error } = f.id ? await supabase.from("announcements").update(row).eq("id", f.id as string) : await supabase.from("announcements").insert(row);
    if (error) return toast.error(error.message);
    await audit(f.id ? "update_announcement" : "create_announcement", "announcements"); setF(empty); qc.invalidateQueries({ queryKey: ["adm-ann"] }); toast.success("सेव हुआ");
  }
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div><PageHeader title="घोषणाएँ" />
        <Card className="space-y-3 text-sm">
          <Input placeholder="शीर्षक" value={String(f.title)} onChange={s("title")} />
          <Textarea placeholder="संदेश" rows={5} value={String(f.body)} onChange={s("body")} />
          <div className="flex flex-wrap gap-2">
            <select className={sel} value={String(f.category)} onChange={s("category")}><option value="platform">प्लेटफ़ॉर्म</option><option value="material">नई सामग्री</option><option value="mock_test">मॉक टेस्ट</option><option value="model_paper">मॉडल पेपर</option><option value="update">अपडेट</option><option value="exam">परीक्षा सूचना</option></select>
            <select className={sel} value={String(f.target_class)} onChange={s("target_class")}><option value="">सभी कक्षा</option><option value="10">10</option><option value="12">12</option></select>
            <select className={sel} value={String(f.target_stream)} onChange={s("target_stream")}><option value="">सभी स्ट्रीम</option><option value="science">Science</option><option value="arts">Arts</option><option value="commerce">Commerce</option></select>
            <select className={sel} value={String(f.target_medium)} onChange={s("target_medium")}><option value="">सभी माध्यम</option><option value="hindi">हिंदी</option><option value="english">English</option></select>
          </div>
          <Input placeholder="स्रोत लिंक (आधिकारिक सूचना के लिए ज़रूरी)" value={String(f.source_url)} onChange={s("source_url")} />
          <div className="flex flex-wrap items-center gap-3"><label className="flex items-center gap-1"><Checkbox checked={!!f.is_official} onCheckedChange={(v) => setF({ ...f, is_official: !!v })} /> आधिकारिक स्रोत से</label>
            <label className="flex items-center gap-1">प्रकाशन<input type="datetime-local" className={sel} value={String(f.publish_at ?? "").slice(0, 16)} onChange={s("publish_at")} /></label>
            <select className={sel} value={String(f.status)} onChange={s("status")}>{STATUSES.map((x) => <option key={x} value={x}>{STATUS_LABEL[x]}</option>)}</select></div>
          <p className="text-xs text-muted-foreground">कभी भी असत्यापित परीक्षा तिथि या परिणाम को आधिकारिक न बताएँ।</p>
          <Button onClick={save}>{f.id ? "अपडेट" : "प्रकाशित / सेव"}</Button>
        </Card>
      </div>
      <div className="space-y-2 lg:pt-16">{list.data?.map((a) => (
        <Card key={a.id} className="py-3 text-sm"><div className="flex justify-between"><strong>{a.title}</strong><span className="text-xs">{STATUS_LABEL[a.status]} · {new Date(a.publish_at).toLocaleString("hi-IN")}</span></div><p className="text-muted-foreground">{a.body.slice(0, 120)}</p>
          <div className="mt-1 flex gap-2"><Button size="sm" variant="ghost" onClick={() => setF({ ...a, target_class: a.target_class ?? "", target_stream: a.target_stream ?? "", target_medium: a.target_medium ?? "", source_url: a.source_url ?? "" })}>बदलें</Button><Button size="sm" variant="ghost" className="text-destructive" onClick={async () => { await supabase.from("announcements").delete().eq("id", a.id); qc.invalidateQueries({ queryKey: ["adm-ann"] }); }}>हटाएँ</Button></div></Card>
      ))}</div>
    </div>
  );
}
