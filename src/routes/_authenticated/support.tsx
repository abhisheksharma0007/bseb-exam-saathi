import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Card, Empty, PageHeader } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/support")({
  head: () => ({ meta: [{"title": "सहायता — Bihar Board Exam Saathi"}, {"name": "description", "content": "शिकायत, सामग्री सुधार और सपोर्ट टिकट"}, {"property": "og:title", "content": "सहायता — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "शिकायत, सामग्री सुधार और सपोर्ट टिकट"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: Support,
});

const TICKET_CAT: Record<string, string> = { general: "सामान्य", content_correction: "सामग्री सुधार", wrong_answer: "गलत उत्तर", ai_feedback: "AI फ़ीडबैक", account: "अकाउंट", deletion_request: "अकाउंट हटाना" };
const TICKET_STATUS: Record<string, string> = { open: "खुला", in_progress: "प्रगति में", resolved: "हल हुआ", reopened: "फिर खोला" };

function Support() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [f, setF] = useState({ category: "general", subject: "", message: "" });
  const t = useQuery({ queryKey: ["tickets", user?.id], queryFn: async () => (await supabase.from("support_tickets").select("*").eq("user_id", user!.id).order("created_at", { ascending: false })).data ?? [] });
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (f.subject.trim().length < 3 || f.message.trim().length < 10) return toast.error("विषय और पूरा विवरण लिखें");
    const { error } = await supabase.from("support_tickets").insert({ user_id: user!.id, category: f.category, subject: f.subject.trim().slice(0, 150), message: f.message.trim().slice(0, 4000) });
    if (error) return toast.error(error.message);
    toast.success("टिकट बन गया"); setF({ category: "general", subject: "", message: "" }); qc.invalidateQueries({ queryKey: ["tickets"] });
  }
  return (
    <div className="space-y-4">
      <PageHeader title="सहायता" subtitle="कोई समस्या, गलती या सुझाव? हमें बताएँ।" />
      <Card>
        <form onSubmit={submit} className="space-y-3">
          <select className="h-10 w-full rounded-xl border bg-card px-3 text-sm" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} aria-label="श्रेणी">{Object.entries(TICKET_CAT).filter(([k]) => k !== "deletion_request").map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <Input placeholder="विषय" value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} />
          <Textarea placeholder="पूरा विवरण…" rows={4} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />
          <Button type="submit">टिकट भेजें</Button>
        </form>
      </Card>
      {(t.data ?? []).length === 0 ? <Empty title="कोई टिकट नहीं" /> : t.data!.map((x) => (
        <Card key={x.id}>
          <div className="flex gap-2 text-xs"><span className="rounded-full bg-primary-soft px-2 py-0.5 font-semibold text-primary">{TICKET_CAT[x.category]}</span><span className="rounded-full bg-muted px-2 py-0.5">{TICKET_STATUS[x.status]}</span></div>
          <p className="mt-1 font-bold">{x.subject}</p><p className="whitespace-pre-wrap text-sm text-muted-foreground">{x.message}</p>
          {x.admin_reply && <p className="mt-2 rounded-xl bg-leaf-soft p-3 text-sm"><strong>टीम का जवाब:</strong> {x.admin_reply}</p>}
          {x.status === "resolved" && <Button size="sm" variant="ghost" onClick={async () => { await supabase.from("support_tickets").update({ status: "reopened" }).eq("id", x.id); qc.invalidateQueries({ queryKey: ["tickets"] }); }}>फिर से खोलें</Button>}
        </Card>
      ))}
    </div>
  );
}
