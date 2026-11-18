import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { audit } from "@/lib/admin";
import { Card, PageHeader } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/_authenticated/admin/settings")({ head: () => ({ meta: [{"title": "प्लेटफॉर्म सेटिंग — Bihar Board Exam Saathi Admin"}, {"name": "description", "content": "ऐप की सेटिंग और अधिकृत रोल।"}, {"property": "og:title", "content": "प्लेटफॉर्म सेटिंग — Bihar Board Exam Saathi Admin"}, {"property": "og:description", "content": "ऐप की सेटिंग और अधिकृत रोल।"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}, {"name": "robots", "content": "noindex"}] }), component: Settings });

function Settings() {
  const qc = useQueryClient();
  const s = useQuery({ queryKey: ["platform"], queryFn: async () => (await supabase.from("app_settings").select("value").eq("key", "platform").single()).data?.value as Record<string, unknown> });
  const admins = useQuery({ queryKey: ["adm-roles"], queryFn: async () => { const { data } = await supabase.from("user_roles").select("user_id, role").neq("role", "student"); const ids = [...new Set((data ?? []).map((d) => d.user_id))]; const { data: p } = ids.length ? await supabase.from("profiles").select("id, full_name").in("id", ids) : { data: [] }; return ids.map((id) => ({ id, name: p?.find((x) => x.id === id)?.full_name ?? id, roles: (data ?? []).filter((d) => d.user_id === id).map((d) => d.role) })); } });
  const [f, setF] = useState<Record<string, unknown>>({});
  useEffect(() => { if (s.data) setF(s.data); }, [s.data]);
  const field = (k: string, l: string) => <label className="block">{l}<Input value={String(f[k] ?? "")} onChange={(e) => setF({ ...f, [k]: e.target.value })} className="mt-1" /></label>;
  return (
    <div className="space-y-4">
      <PageHeader title="प्लेटफ़ॉर्म सेटिंग्स और रोल" />
      <Card className="space-y-3 text-sm">
        {field("app_name", "ऐप का नाम")}{field("contact_email", "संपर्क ईमेल")}{field("support_link", "सपोर्ट लिंक (WhatsApp/Telegram)")}{field("current_session", "वर्तमान सत्र")}{field("logo_url", "लोगो URL")}
        <div className="flex items-center gap-3"><Switch checked={!!f.maintenance} onCheckedChange={(v) => setF({ ...f, maintenance: v })} id="mm" /><label htmlFor="mm">मेंटेनेंस मोड</label></div>
        <Button onClick={async () => { const { error } = await supabase.from("app_settings").upsert({ key: "platform", value: f as never }); if (error) return toast.error(error.message); await audit("update_platform_settings", "app_settings", "platform"); qc.invalidateQueries({ queryKey: ["platform"] }); toast.success("सेव हुआ"); }}>सेव करें</Button>
        <p className="text-xs text-muted-foreground">Privacy, Terms, About और Disclaimer पेज ऐप में हैं; बदलाव के लिए टीम से कहें।</p>
      </Card>
      <RevisionIntervals />
      <Card className="text-sm">
        <h2 className="font-bold">एडमिन टीम</h2>
        <p className="text-xs text-muted-foreground">रोल देने/हटाने के लिए “छात्र” पेज पर व्यक्ति को खोलें। रोल: super_admin (सब कुछ), content_admin (सामग्री), question_editor (प्रश्न), support_admin (सपोर्ट)।</p>
        <div className="mt-2 divide-y">{admins.data?.map((a) => <p key={a.id} className="flex justify-between py-2"><span>{a.name}</span><span className="text-xs">{a.roles.join(", ")}</span></p>)}</div>
      </Card>
    </div>
  );
}

function RevisionIntervals() {
  const r = useQuery({ queryKey: ["rev-settings"], queryFn: async () => (await supabase.from("app_settings").select("value").eq("key", "revision").maybeSingle()).data?.value as { intervals?: number[] } | undefined });
  const [v, setV] = useState("");
  useEffect(() => { setV((r.data?.intervals ?? [1, 3, 7, 14, 30]).join(", ")); }, [r.data]);
  async function save() {
    const arr = v.split(",").map((x) => Number(x.trim()));
    if (arr.length < 1 || arr.length > 10 || arr.some((n) => !Number.isInteger(n) || n < 1 || n > 365)) return toast.error("1 से 365 के बीच पूर्ण संख्याएँ, कॉमा से अलग (अधिकतम 10)");
    const { error } = await supabase.from("app_settings").upsert({ key: "revision", value: { intervals: arr } as never });
    if (error) return toast.error(error.message);
    await audit("update_revision_intervals", "app_settings", "revision"); toast.success("रिवीजन अंतराल सेव हुए");
  }
  return (
    <Card className="space-y-2 text-sm">
      <h2 className="font-bold">स्पेस्ड रिवीजन अंतराल (दिन)</h2>
      <p className="text-xs text-muted-foreground">गलत उत्तर पहले अंतराल पर लौटता है; हर सही उत्तर पर अगले अंतराल पर जाता है; आख़िरी के बाद सूची से हट जाता है।</p>
      <Input value={v} onChange={(e) => setV(e.target.value)} aria-label="अंतराल" />
      <Button onClick={save}>सेव करें</Button>
    </Card>
  );
}
