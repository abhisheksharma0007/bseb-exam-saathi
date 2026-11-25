import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Pencil, Archive, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { audit } from "@/lib/admin";
import { RESOURCE_KINDS, resourceError, type Resource } from "@/lib/resources";
import { useAuth } from "@/lib/auth";
import { BoardSelect } from "@/components/app/BoardSelect";
import { PageHeader, Empty, ErrorBox } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_authenticated/admin/resources")({
  head: () => ({ meta: [{ title: "स्रोत सामग्री प्रबंधन — Exam Saathi Admin" }, { name: "description", content: "बोर्ड और कक्षा अनुसार स्रोत लिंक, नोट्स, पेपर और सत्यापन का प्रबंधन।" }, { property: "og:title", content: "स्रोत सामग्री प्रबंधन — Exam Saathi Admin" }, { property: "og:description", content: "प्रकाशक और स्रोत सहित अध्ययन सामग्री संपादन।" }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }, { name: "robots", content: "noindex" }] }),
  component: AdminResources,
});

type Form = Pick<Resource, "subject_name" | "title" | "kind" | "session_label" | "medium" | "url" | "source_url" | "publisher" | "is_official" | "verified_on" | "status"> & { id?: string };
const blank = (): Form => ({ title: "", subject_name: null, kind: "notes", session_label: null, medium: "publisher", url: "", source_url: "", publisher: "", is_official: false, verified_on: null, status: "draft" });

function AdminResources() {
  const { roles } = useAuth();
  const canEdit = roles.some((r) => r === "super_admin" || r === "content_admin");
  const qc = useQueryClient();
  const [board, setBoard] = useState("CBSE");
  const [cls, setCls] = useState("10");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<Form | null>(null);
  const [busy, setBusy] = useState(false);
  const rows = useQuery({ queryKey: ["adm-resources", board, cls], queryFn: async () => {
    const { data, error } = await supabase.from("academic_resources").select("*").eq("board_code", board).eq("class_level", Number(cls)).order("subject_name").order("session_label", { ascending: false });
    if (error) throw error; return data;
  } });
  const subjects = useQuery({ queryKey: ["adm-resource-subjects", board, cls], queryFn: async () => {
    const { data, error } = await supabase.from("subjects").select("name_en,name_hi").eq("board_code", board).eq("class_level", Number(cls)).eq("is_active", true);
    if (error) throw error; return [...new Map((data ?? []).map((s) => [s.name_en, s])).values()].sort((a, b) => a.name_en.localeCompare(b.name_en));
  } });
  async function invalidate() {
    await Promise.all([qc.invalidateQueries({ queryKey: ["adm-resources"] }), qc.invalidateQueries({ queryKey: ["academic-resources"] })]);
  }
  async function save() {
    if (!form || !canEdit) return;
    const value = { ...form, title: form.title.trim(), url: form.url.trim(), source_url: form.source_url.trim(), publisher: form.publisher.trim() };
    const error = resourceError(value, (subjects.data ?? []).map((s) => s.name_en));
    if (error) return toast.error(error);
    setBusy(true);
    try {
      const { id, ...fields } = value;
      const payload = { ...fields, board_code: board, class_level: Number(cls) };
      const result = id ? await supabase.from("academic_resources").update(payload).eq("id", id) : await supabase.from("academic_resources").insert(payload);
      if (result.error) throw result.error;
      await audit(id ? "update_resource" : "create_resource", "academic_resources", id, { board, cls, title: value.title });
      await invalidate(); setForm(null); toast.success("सामग्री सेव हुई");
    } catch (e) { toast.error(e instanceof Error ? e.message : "सामग्री सेव नहीं हो सकी"); } finally { setBusy(false); }
  }
  async function archive(r: Resource) {
    if (!canEdit || busy) return;
    setBusy(true);
    const { error } = await supabase.from("academic_resources").update({ status: "archived" }).eq("id", r.id);
    if (error) toast.error(error.message); else { await audit("archive_resource", "academic_resources", r.id); await invalidate(); toast.success("सामग्री हटाकर आर्काइव की गई"); }
    setBusy(false);
  }
  const field = (label: string, key: "title" | "url" | "source_url" | "publisher" | "session_label" | "verified_on", type = "text") => <label className="block min-w-0 text-sm font-medium">{label}<Input type={type} className="mt-1" value={form?.[key] ?? ""} onChange={(e) => setForm((f) => f ? { ...f, [key]: e.target.value || (["session_label", "verified_on"].includes(key) ? null : "") } : f)} /></label>;
  const visible = (rows.data ?? []).filter((r) => `${r.title} ${r.publisher} ${r.session_label ?? ""}`.toLocaleLowerCase().includes(search.toLocaleLowerCase()));
  return <div>
    <PageHeader title="स्रोत सामग्री" subtitle="नोट्स, पेपर, वीडियो और मूल प्रकाशक के लिंक" action={canEdit ? <Button onClick={() => setForm(blank())}><Plus />सामग्री जोड़ें</Button> : undefined} />
    <div className="mb-5 grid gap-3 border-b pb-5 sm:grid-cols-[1fr_140px_1fr]"><BoardSelect value={board} onChange={(v) => { setBoard(v); setForm(null); }} /><Select value={cls} onValueChange={(v) => { setCls(v); setForm(null); }}><SelectTrigger aria-label="सामग्री की कक्षा"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="10">कक्षा 10</SelectItem><SelectItem value="12">कक्षा 12</SelectItem></SelectContent></Select><Input aria-label="स्रोत सामग्री खोजें" placeholder="शीर्षक, प्रकाशक या सत्र" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
    {rows.isPending ? <Skeleton className="h-40 rounded-lg" /> : rows.error ? <ErrorBox error={rows.error} /> : visible.length === 0 ? <Empty title="सामग्री नहीं मिली" /> : <div className="divide-y border-y">{visible.map((r) => <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div className="min-w-0 flex-1"><p className="break-words font-semibold">{r.title}</p><p className="mt-1 text-xs text-muted-foreground">{RESOURCE_KINDS[r.kind as keyof typeof RESOURCE_KINDS]} · {r.session_label ?? "सभी सत्र"} · {r.publisher} · {r.status === "published" ? "प्रकाशित" : r.status === "archived" ? "आर्काइव" : "ड्राफ़्ट"} · {r.is_official ? "आधिकारिक स्रोत" : "साझा सामग्री"}</p></div><div className="flex shrink-0 gap-1"><Button asChild size="icon" variant="ghost" aria-label={`${r.title} खोलें`} title="मूल सामग्री खोलें"><a href={r.url} target="_blank" rel="noopener noreferrer"><ExternalLink /></a></Button>{canEdit && <><Button size="icon" variant="outline" aria-label={`${r.title} संपादित करें`} title="संपादित करें" disabled={busy} onClick={() => setForm(r)}><Pencil /></Button><Button size="icon" variant="ghost" aria-label={`${r.title} आर्काइव करें`} title="आर्काइव करें" disabled={busy || r.status === "archived"} onClick={() => archive(r)}><Archive /></Button></>}</div></div>)}</div>}
    <Dialog open={!!form} onOpenChange={(open) => { if (!open && !busy) setForm(null); }}><DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl"><DialogHeader><DialogTitle>{form?.id ? "सामग्री संपादित करें" : "सामग्री जोड़ें"}</DialogTitle><DialogDescription>{board} · कक्षा {cls} · स्रोत और प्रकाशक के साथ</DialogDescription></DialogHeader>{form && <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); void save(); }}>
      {field("शीर्षक", "title")}
      <div className="grid grid-cols-2 gap-3"><label className="text-sm font-medium">विषय<Select value={form.subject_name ?? "all"} onValueChange={(v) => setForm({ ...form, subject_name: v === "all" ? null : v })}><SelectTrigger aria-label="सामग्री का विषय" className="mt-1"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">कक्षा के सभी विषय</SelectItem>{subjects.data?.map((s) => <SelectItem key={s.name_en} value={s.name_en}>{s.name_hi}</SelectItem>)}</SelectContent></Select></label><label className="text-sm font-medium">सामग्री प्रकार<Select value={form.kind} onValueChange={(v) => setForm({ ...form, kind: v })}><SelectTrigger aria-label="सामग्री प्रकार" className="mt-1"><SelectValue /></SelectTrigger><SelectContent>{Object.entries(RESOURCE_KINDS).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}</SelectContent></Select></label></div>
      {field("सामग्री का HTTPS लिंक", "url")}{field("मूल स्रोत का HTTPS लिंक", "source_url")}{field("प्रकाशक / Creator", "publisher")}
      <div className="grid grid-cols-2 gap-3">{field("सत्र (वैकल्पिक)", "session_label")}{field("सत्यापन तारीख", "verified_on", "date")}</div>
      <div className="grid grid-cols-2 gap-3"><label className="text-sm font-medium">संस्करण<Select value={form.medium} onValueChange={(v) => setForm({ ...form, medium: v })}><SelectTrigger aria-label="सामग्री संस्करण" className="mt-1"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="publisher">प्रकाशक का संस्करण</SelectItem><SelectItem value="hindi">हिंदी</SelectItem><SelectItem value="english">English</SelectItem></SelectContent></Select></label><label className="text-sm font-medium">स्थिति<Select value={form.status} onValueChange={(v) => { if (v === "draft" || v === "published" || v === "archived") setForm({ ...form, status: v }); }}><SelectTrigger aria-label="प्रकाशन स्थिति" className="mt-1"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="draft">ड्राफ़्ट</SelectItem><SelectItem value="published">प्रकाशित</SelectItem><SelectItem value="archived">आर्काइव</SelectItem></SelectContent></Select></label></div>
      <label className="flex items-center justify-between gap-3 text-sm font-medium">सत्यापित आधिकारिक स्रोत<Switch checked={form.is_official} onCheckedChange={(v) => setForm({ ...form, is_official: v })} /></label>
      <div className="flex justify-end gap-2 border-t pt-4"><Button type="button" variant="outline" disabled={busy} onClick={() => setForm(null)}>रद्द करें</Button><Button type="submit" disabled={busy || !canEdit}>{busy ? "सेव हो रहा है…" : "सेव करें"}</Button></div>
    </form>}</DialogContent></Dialog>
  </div>;
}