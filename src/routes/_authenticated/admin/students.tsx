import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { audit } from "@/lib/admin";
import { Card, PageHeader } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/_authenticated/admin/students")({ head: () => ({ meta: [{"title": "छात्र प्रबंधन — Bihar Board Exam Saathi Admin"}, {"name": "description", "content": "छात्रों की जानकारी और प्रगति का प्रबंधन।"}, {"property": "og:title", "content": "छात्र प्रबंधन — Bihar Board Exam Saathi Admin"}, {"property": "og:description", "content": "छात्रों की जानकारी और प्रगति का प्रबंधन।"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}, {"name": "robots", "content": "noindex"}] }), component: Students });
const PAGE = 25;
const ROLES = ["super_admin", "content_admin", "question_editor", "support_admin"] as const;

function Students() {
  const qc = useQueryClient();
  const { roles } = useAuth();
  const isSuper = roles.includes("super_admin");
  const [search, setSearch] = useState(""); const [cls, setCls] = useState(""); const [stream, setStream] = useState(""); const [medium, setMedium] = useState(""); const [page, setPage] = useState(0);
  const [view, setView] = useState<string | null>(null);
  const q = useQuery({
    queryKey: ["adm-students", search, cls, stream, medium, page],
    queryFn: async () => {
      let r = supabase.from("profiles").select("*", { count: "exact" });
      if (search.trim()) r = r.or(`full_name.ilike.%${search.trim()}%,mobile.ilike.%${search.trim()}%`);
      if (cls) r = r.eq("class_level", Number(cls)); if (stream) r = r.eq("stream", stream); if (medium) r = r.eq("medium", medium);
      const { data, count, error } = await r.order("created_at", { ascending: false }).range(page * PAGE, page * PAGE + PAGE - 1);
      if (error) throw error; return { rows: data ?? [], count: count ?? 0 };
    },
  });
  async function suspend(id: string, v: boolean) {
    const { error } = await supabase.from("profiles").update({ is_suspended: v }).eq("id", id);
    if (error) return toast.error(error.message);
    await audit(v ? "suspend_student" : "reactivate_student", "profiles", id); qc.invalidateQueries({ queryKey: ["adm-students"] });
  }
  async function exportCsv() {
    const { data } = await supabase.from("profiles").select("id,full_name,class_level,stream,medium,session_label,xp,current_streak,created_at").limit(10000);
    const rows = [["id", "name", "class", "stream", "medium", "session", "xp", "streak", "joined"], ...(data ?? []).map((r) => [r.id, r.full_name, r.class_level, r.stream, r.medium, r.session_label, r.xp, r.current_streak, r.created_at])];
    const blob = new Blob(["\uFEFF" + rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "students.csv"; a.click();
    await audit("export_students", "profiles");
  }
  const sel = "h-9 rounded-lg border bg-card px-2 text-sm";
  return (
    <div>
      <PageHeader title="छात्र प्रबंधन" action={isSuper && <Button size="sm" variant="outline" onClick={exportCsv}>CSV एक्सपोर्ट</Button>} />
      <div className="mb-3 flex flex-wrap gap-2">
        <Input placeholder="नाम/मोबाइल खोजें" value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} className="h-9 w-56" />
        <select className={sel} value={cls} onChange={(e) => setCls(e.target.value)}><option value="">सभी कक्षा</option><option value="10">10</option><option value="12">12</option></select>
        <select className={sel} value={stream} onChange={(e) => setStream(e.target.value)}><option value="">सभी स्ट्रीम</option><option value="science">Science</option><option value="arts">Arts</option><option value="commerce">Commerce</option></select>
        <select className={sel} value={medium} onChange={(e) => setMedium(e.target.value)}><option value="">सभी माध्यम</option><option value="hindi">हिंदी</option><option value="english">English</option></select>
      </div>
      <Card className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left text-xs"><tr><th className="p-3">नाम</th><th>कक्षा</th><th>माध्यम</th><th>XP</th><th>जुड़े</th><th>स्थिति</th><th></th></tr></thead>
          <tbody>{q.data?.rows.map((s) => (
            <tr key={s.id} className="border-t">
              <td className="p-3 font-semibold">{s.full_name || "—"}{s.deletion_requested_at && <span className="ml-1 text-xs text-destructive">(हटाने का अनुरोध)</span>}</td>
              <td>{s.class_level ?? "—"} {s.stream ?? ""}</td><td>{s.medium}</td><td>{s.xp}</td><td>{new Date(s.created_at).toLocaleDateString("hi-IN")}</td>
              <td>{s.is_suspended ? <span className="text-destructive">निलंबित</span> : "सक्रिय"}</td>
              <td className="space-x-1 whitespace-nowrap p-2"><Button size="sm" variant="ghost" onClick={() => setView(s.id)}>देखें</Button>{isSuper && <Button size="sm" variant="ghost" onClick={() => suspend(s.id, !s.is_suspended)}>{s.is_suspended ? "सक्रिय करें" : "निलंबित"}</Button>}</td>
            </tr>))}</tbody>
        </table>
      </Card>
      <div className="mt-3 flex items-center gap-3 text-sm"><Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>पिछला</Button>{page + 1} / {Math.max(1, Math.ceil((q.data?.count ?? 0) / PAGE))}<Button size="sm" variant="outline" disabled={(page + 1) * PAGE >= (q.data?.count ?? 0)} onClick={() => setPage(page + 1)}>अगला</Button></div>
      <Dialog open={!!view} onOpenChange={(o) => !o && setView(null)}><DialogContent className="max-h-[85vh] overflow-y-auto">{view && <StudentDetail id={view} isSuper={isSuper} />}</DialogContent></Dialog>
    </div>
  );
}

function StudentDetail({ id, isSuper }: { id: string; isSuper: boolean }) {
  const qc = useQueryClient();
  const d = useQuery({
    queryKey: ["adm-student", id],
    queryFn: async () => {
      const [p, a, pa, r, plans, subs] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", id).single(),
        supabase.from("test_attempts").select("score,total,submitted_at,tests(title)").eq("user_id", id).not("submitted_at", "is", null).order("submitted_at", { ascending: false }).limit(10),
        supabase.from("practice_answers").select("is_correct").eq("user_id", id).limit(2000),
        supabase.from("user_roles").select("role").eq("user_id", id),
        supabase.from("plans").select("id,name,validity_days"),
        supabase.from("subscriptions").select("*, plans(name)").eq("user_id", id).order("created_at", { ascending: false }),
      ]);
      return { p: p.data, attempts: a.data ?? [], answers: pa.data ?? [], roles: (r.data ?? []).map((x) => x.role), plans: plans.data ?? [], subs: subs.data ?? [] };
    },
  });
  if (!d.data?.p) return null;
  const { p, attempts, answers, roles, plans, subs } = d.data;
  const acc = answers.length ? Math.round((answers.filter((x) => x.is_correct).length / answers.length) * 100) : 0;
  async function toggleRole(role: (typeof ROLES)[number]) {
    const has = roles.includes(role);
    const { error } = has ? await supabase.from("user_roles").delete().eq("user_id", id).eq("role", role) : await supabase.from("user_roles").insert({ user_id: id, role });
    if (error) return toast.error(error.message);
    await audit(has ? "revoke_role" : "grant_role", "user_roles", id, { role }); qc.invalidateQueries({ queryKey: ["adm-student", id] });
  }
  async function grant(planId: string) {
    const plan = plans.find((x) => x.id === planId); if (!plan) return;
    const ends = plan.validity_days ? new Date(Date.now() + plan.validity_days * 864e5).toISOString() : null;
    const { error } = await supabase.from("subscriptions").insert({ user_id: id, plan_id: planId, ends_at: ends });
    if (error) return toast.error(error.message);
    await audit("grant_subscription", "subscriptions", id, { plan: plan.name }); qc.invalidateQueries({ queryKey: ["adm-student", id] });
  }
  return (
    <>
      <DialogHeader><DialogTitle>{p.full_name}</DialogTitle></DialogHeader>
      <div className="space-y-3 text-sm">
        <p>कक्षा {p.class_level} {p.stream} · {p.medium} · सत्र {p.session_label} · मोबाइल {p.mobile ?? "—"}</p>
        <p>XP {p.xp} · स्ट्रीक {p.current_streak} · {answers.length} प्रश्न · सटीकता {acc}%</p>
        <div><p className="font-bold">टेस्ट इतिहास</p>{attempts.length === 0 ? <p className="text-muted-foreground">कोई नहीं</p> : attempts.map((a, i) => <p key={i}>{(a.tests as { title: string } | null)?.title}: {a.score}/{a.total}</p>)}</div>
        <div><p className="font-bold">सब्सक्रिप्शन</p>{subs.map((s) => <p key={s.id}>{(s.plans as { name: string } | null)?.name} · {s.status} {s.ends_at && `→ ${new Date(s.ends_at).toLocaleDateString("hi-IN")}`} {isSuper && s.status === "active" && <button className="ml-2 text-destructive" onClick={async () => { await supabase.from("subscriptions").update({ status: "cancelled" }).eq("id", s.id); await audit("cancel_subscription", "subscriptions", s.id); qc.invalidateQueries({ queryKey: ["adm-student", id] }); }}>रद्द करें</button>}</p>)}
          {isSuper && <select className="mt-1 h-9 rounded-lg border px-2" defaultValue="" onChange={(e) => e.target.value && grant(e.target.value)}><option value="">प्लान दें…</option>{plans.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>}</div>
        {isSuper && <div><p className="font-bold">एडमिन रोल</p><div className="mt-1 flex flex-wrap gap-2">{ROLES.map((r) => <button key={r} onClick={() => toggleRole(r)} className={`rounded-full border px-3 py-1 text-xs ${roles.includes(r) ? "bg-primary text-primary-foreground" : ""}`}>{r}</button>)}</div></div>}
      </div>
    </>
  );
}
