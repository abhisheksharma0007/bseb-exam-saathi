import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { audit } from "@/lib/admin";
import { Card, PageHeader } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DeletionRequests } from "@/components/admin/DeletionRequests";

export const Route = createFileRoute("/_authenticated/admin/support")({ head: () => ({ meta: [{"title": "सपोर्ट प्रबंधन — Bihar Board Exam Saathi Admin"}, {"name": "description", "content": "छात्रों की शिकायत और सामग्री सुधार अनुरोध।"}, {"property": "og:title", "content": "सपोर्ट प्रबंधन — Bihar Board Exam Saathi Admin"}, {"property": "og:description", "content": "छात्रों की शिकायत और सामग्री सुधार अनुरोध।"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}, {"name": "robots", "content": "noindex"}] }), component: SupportAdmin });
const sel = "h-9 rounded-lg border bg-card px-2 text-sm";

function SupportAdmin() {
  const qc = useQueryClient();
  const [status, setStatus] = useState("open");
  const tickets = useQuery({ queryKey: ["adm-tickets", status], queryFn: async () => { let q = supabase.from("support_tickets").select("*").order("created_at", { ascending: false }).limit(100); if (status) q = q.in("status", status === "open" ? ["open", "reopened", "in_progress"] : [status]); return (await q).data ?? []; } });
  const reports = useQuery({ queryKey: ["adm-reports"], queryFn: async () => (await supabase.from("question_reports").select("*, questions(question_text)").eq("status", "open").order("created_at", { ascending: false }).limit(100)).data ?? [] });
  const contentReports = useQuery({ queryKey: ["adm-content-reports"], queryFn: async () => {
    const { data, error } = await supabase.from("content_reports").select("id,content_type,content_id,excerpt,reason,status,created_at").eq("status", "open").order("created_at", { ascending: false }).limit(100);
    if (error) throw error; return data ?? [];
  } });
  async function resolveContentReport(id: string, status: "resolved" | "rejected") {
    const { error } = await supabase.from("content_reports").update({ status }).eq("id", id);
    if (error) return toast.error("रिपोर्ट अपडेट नहीं हुई");
    await qc.invalidateQueries({ queryKey: ["adm-content-reports"] }); toast.success("रिपोर्ट अपडेट हुई");
  }
  const [reply, setReply] = useState<Record<string, string>>({});
  async function update(id: string, s: string) {
    const { error } = await supabase.from("support_tickets").update({ status: s, admin_reply: reply[id] ?? undefined }).eq("id", id);
    if (error) return toast.error(error.message);
    await audit("ticket_" + s, "support_tickets", id); qc.invalidateQueries({ queryKey: ["adm-tickets"] });
  }
  return (
    <div>
      <PageHeader title="सपोर्ट प्रबंधन" />
      <Tabs defaultValue="tickets">
        <TabsList className="h-auto max-w-full flex-wrap"><TabsTrigger value="tickets">टिकट / शिकायतें</TabsTrigger><TabsTrigger value="reports">प्रश्न ({reports.data?.length ?? 0})</TabsTrigger><TabsTrigger value="content">AI / Notes ({contentReports.data?.length ?? 0})</TabsTrigger><TabsTrigger value="deletion">Account deletion</TabsTrigger></TabsList>
        <TabsContent value="tickets" className="space-y-2">
          <select className={sel} value={status} onChange={(e) => setStatus(e.target.value)}><option value="open">खुले</option><option value="resolved">हल हुए</option><option value="">सभी</option></select>
          {tickets.data?.map((t) => (
            <Card key={t.id} className="space-y-2 text-sm">
              <div className="flex flex-wrap gap-2 text-xs"><span className="rounded-full bg-primary-soft px-2 font-semibold text-primary">{t.category}</span><span>{t.status}</span><span className="text-muted-foreground">{new Date(t.created_at).toLocaleString("hi-IN")}</span></div>
              <p className="font-bold">{t.subject}</p><p className="whitespace-pre-wrap text-muted-foreground">{t.message}</p>
              <Textarea rows={2} placeholder="जवाब…" defaultValue={t.admin_reply ?? ""} onChange={(e) => setReply({ ...reply, [t.id]: e.target.value })} />
              <div className="flex gap-2"><Button size="sm" onClick={() => update(t.id, "resolved")}>हल करें</Button><Button size="sm" variant="outline" onClick={() => update(t.id, "in_progress")}>प्रगति में</Button>{t.status === "resolved" && <Button size="sm" variant="ghost" onClick={() => update(t.id, "reopened")}>फिर खोलें</Button>}</div>
            </Card>))}
        </TabsContent>
        <TabsContent value="reports" className="space-y-2">
          {reports.data?.map((r) => (
            <Card key={r.id} className="text-sm"><p className="font-semibold">{(r.questions as { question_text: string } | null)?.question_text}</p><p className="mt-1 text-destructive">रिपोर्ट: {r.reason}</p>
              <div className="mt-2 flex gap-2"><Button size="sm" onClick={async () => { await supabase.from("question_reports").update({ status: "resolved" }).eq("id", r.id); await supabase.from("questions").update({ status: "under_review" }).eq("id", r.question_id); await audit("report_resolved", "question_reports", r.id); qc.invalidateQueries({ queryKey: ["adm-reports"] }); toast.success("प्रश्न समीक्षा में भेजा"); }}>समीक्षा में भेजें</Button>
                <Button size="sm" variant="ghost" onClick={async () => { await supabase.from("question_reports").update({ status: "rejected" }).eq("id", r.id); qc.invalidateQueries({ queryKey: ["adm-reports"] }); }}>अस्वीकार</Button></div></Card>))}
        </TabsContent>
        <TabsContent value="content" className="space-y-3">
          {contentReports.isError && <p role="alert">रिपोर्ट नहीं मिली। <Button variant="outline" onClick={() => contentReports.refetch()}>फिर कोशिश करें</Button></p>}
          {!contentReports.isPending && !contentReports.isError && !contentReports.data?.length && <p className="py-4 text-sm text-muted-foreground">अभी कोई खुली AI / Notes रिपोर्ट नहीं है।</p>}
          {contentReports.data?.map((r) => <Card key={r.id} className="space-y-3 text-sm">
            <p className="font-semibold">{r.content_type === "ai" ? "AI answer" : "Note"} · {new Date(r.created_at).toLocaleDateString("hi-IN")}</p>
            <p className="whitespace-pre-wrap text-destructive">{r.reason}</p>
            {r.content_id && <p className="break-all text-xs text-muted-foreground">Reference: {r.content_id}</p>}
            {r.excerpt && <details><summary className="cursor-pointer text-primary">छात्र द्वारा भेजा गया उत्तर अंश</summary><p className="mt-2 max-h-72 overflow-y-auto whitespace-pre-wrap break-words">{r.excerpt}</p></details>}
            <div className="flex gap-2"><Button size="sm" onClick={() => resolveContentReport(r.id, "resolved")}>समीक्षा पूरी</Button><Button variant="outline" size="sm" onClick={() => resolveContentReport(r.id, "rejected")}>अस्वीकार</Button></div>
          </Card>)}
        </TabsContent>
        <TabsContent value="deletion"><DeletionRequests /></TabsContent>
      </Tabs>
    </div>
  );
}
