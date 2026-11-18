import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, PageHeader } from "@/components/app/ui";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/admin/")({ head: () => ({ meta: [{"title": "एडमिन ओवरव्यू — Bihar Board Exam Saathi Admin"}, {"name": "description", "content": "छात्रों, सामग्री और प्लेटफॉर्म का सारांश।"}, {"property": "og:title", "content": "एडमिन ओवरव्यू — Bihar Board Exam Saathi Admin"}, {"property": "og:description", "content": "छात्रों, सामग्री और प्लेटफॉर्म का सारांश।"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}, {"name": "robots", "content": "noindex"}] }), component: Overview });

const count = async (t: string, f?: (q: any) => any) => { let q = supabase.from(t as never).select("*", { count: "exact", head: true }); if (f) q = f(q); return (await q).count ?? 0; };

function Overview() {
  const q = useQuery({
    queryKey: ["admin-overview"],
    queryFn: async () => {
      const week = new Date(Date.now() - 7 * 864e5).toISOString();
      const [students, c10, c12, sci, arts, com, newReg, active, questions, chapters, notes, tests, ai, aiErr, openTickets] = await Promise.all([
        count("profiles"), count("profiles", (q) => q.eq("class_level", 10)), count("profiles", (q) => q.eq("class_level", 12)),
        count("profiles", (q) => q.eq("stream", "science")), count("profiles", (q) => q.eq("stream", "arts")), count("profiles", (q) => q.eq("stream", "commerce")),
        count("profiles", (q) => q.gte("created_at", week)), count("profiles", (q) => q.gte("last_active_date", week.slice(0, 10))),
        count("questions", (q) => q.is("deleted_at", null)), count("chapters"), count("notes", (q) => q.eq("status", "published")), count("tests"),
        count("ai_usage_logs", (q) => q.eq("status", "ok")), count("ai_usage_logs", (q) => q.eq("status", "error")), count("support_tickets", (q) => q.in("status", ["open", "reopened"])),
      ]);
      const { data: tok } = await supabase.from("ai_usage_logs").select("input_tokens, output_tokens").gte("created_at", week).limit(5000);
      const tokens = (tok ?? []).reduce((s, r) => s + (r.input_tokens ?? 0) + (r.output_tokens ?? 0), 0);
      const { data: recent } = await supabase.from("admin_audit_logs").select("action, entity, created_at").order("created_at", { ascending: false }).limit(8);
      return { students, c10, c12, sci, arts, com, newReg, active, questions, chapters, notes, tests, ai, aiErr, openTickets, tokens, recent: recent ?? [] };
    },
  });
  if (q.isPending) return <Skeleton className="h-60" />;
  const d = q.data!;
  const stats = [["कुल छात्र", d.students], ["सक्रिय (7 दिन)", d.active], ["नए (7 दिन)", d.newReg], ["कक्षा 10", d.c10], ["कक्षा 12", d.c12], ["Science / Arts / Commerce", `${d.sci} / ${d.arts} / ${d.com}`], ["कुल प्रश्न", d.questions], ["कुल अध्याय", d.chapters], ["प्रकाशित नोट्स", d.notes], ["मॉक टेस्ट", d.tests], ["AI अनुरोध", d.ai], ["AI त्रुटियाँ", d.aiErr], ["AI टोकन (7 दिन)", d.tokens.toLocaleString("en-IN")], ["खुले टिकट", d.openTickets], ["सब्सक्रिप्शन आय", "₹0 (गेटवे जुड़ा नहीं)"]];
  return (
    <div>
      <PageHeader title="एडमिन ओवरव्यू" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">{stats.map(([l, v]) => <Card key={l as string}><p className="text-xs text-muted-foreground">{l}</p><p className="font-display text-2xl font-bold text-navy">{v}</p></Card>)}</div>
      <Card className="mt-4"><h2 className="font-bold">हाल की गतिविधि</h2><div className="mt-2 divide-y text-sm">{d.recent.length === 0 ? <p className="py-2 text-muted-foreground">अभी कुछ नहीं</p> : d.recent.map((r, i) => <p key={i} className="py-1.5">{r.action} · {r.entity} <span className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleString("hi-IN")}</span></p>)}</div></Card>
    </div>
  );
}
