import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { audit, STATUSES } from "@/lib/admin";
import { STATUS_LABEL } from "@/lib/labels";
import { Card, PageHeader } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { BoardSelect } from "@/components/app/BoardSelect";
import { BoardManager } from "@/components/admin/BoardManager";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/_authenticated/admin/academic")({ head: () => ({ meta: [{"title": "कक्षा और विषय प्रबंधन — Bihar Board Exam Saathi Admin"}, {"name": "description", "content": "विषय, अध्याय, नोट्स और सामग्री का प्रबंधन।"}, {"property": "og:title", "content": "कक्षा और विषय प्रबंधन — Bihar Board Exam Saathi Admin"}, {"property": "og:description", "content": "विषय, अध्याय, नोट्स और सामग्री का प्रबंधन।"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}, {"name": "robots", "content": "noindex"}] }), component: Academic });

const sel = "h-9 rounded-lg border bg-card px-2 text-sm";

function Academic() {
  const qc = useQueryClient();
  const [board, setBoard] = useState("BSEB");
  const [cls, setCls] = useState("10"); const [stream, setStream] = useState("science");
  const [subject, setSubject] = useState<string | null>(null);
  const [chapter, setChapter] = useState<string | null>(null);
  const subjects = useQuery({ queryKey: ["adm-subj", board, cls, stream], queryFn: async () => { let q = supabase.from("subjects").select("*").eq("board_code", board).eq("class_level", Number(cls)).order("sort_order"); q = cls === "12" ? q.eq("stream", stream) : q.is("stream", null); return (await q).data ?? []; } });
  const chapters = useQuery({ queryKey: ["adm-ch", subject], enabled: !!subject, queryFn: async () => (await supabase.from("chapters").select("*").eq("subject_id", subject!).order("sort_order")).data ?? [] });
  const sessions = useQuery({ queryKey: ["sessions"], queryFn: async () => (await supabase.from("academic_sessions").select("*").order("label")).data ?? [] });
  const inv = () => qc.invalidateQueries({ predicate: (q) => String(q.queryKey[0]).startsWith("adm-") });

  async function addSubject() {
    const hi = prompt("विषय का हिंदी नाम"); if (!hi) return; const en = prompt("English name") ?? hi;
    const { error } = await supabase.from("subjects").insert({ board_code: board, class_level: Number(cls), stream: cls === "12" ? stream : null, name_hi: hi, name_en: en, sort_order: (subjects.data?.length ?? 0) + 1 });
    if (error) return toast.error(error.message); await audit("create_subject", "subjects", undefined, { hi }); inv();
  }
  async function move(table: "subjects" | "chapters", list: { id: string; sort_order: number }[], i: number, dir: -1 | 1) {
    const a = list[i], b = list[i + dir]; if (!b) return;
    await Promise.all([supabase.from(table).update({ sort_order: b.sort_order }).eq("id", a.id), supabase.from(table).update({ sort_order: a.sort_order === b.sort_order ? a.sort_order + dir : a.sort_order }).eq("id", b.id)]);
    inv();
  }
  const [editCh, setEditCh] = useState<Record<string, unknown> | null>(null);

  return (
    <div>
      <PageHeader title="कक्षा, विषय और अध्याय" subtitle="चुने हुए बोर्ड के सत्यापित पाठ्यक्रम और स्रोत के अनुसार सामग्री जोड़ें।" />
      <BoardManager />
      <Card className="mb-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold">सत्र:</span>{sessions.data?.map((s) => <button key={s.id} onClick={async () => { await supabase.from("academic_sessions").update({ is_current: false }).neq("id", s.id); await supabase.from("academic_sessions").update({ is_current: true }).eq("id", s.id); qc.invalidateQueries({ queryKey: ["sessions"] }); }} className={`rounded-full border px-3 py-1 ${s.is_current ? "bg-leaf text-leaf-foreground" : ""}`}>{s.label}</button>)}
        <Button size="sm" variant="ghost" onClick={async () => { const l = prompt("नया सत्र (जैसे 2027-28)"); if (l) { await supabase.from("academic_sessions").insert({ label: l }); qc.invalidateQueries({ queryKey: ["sessions"] }); } }}><Plus /> सत्र</Button>
      </Card>
      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <Card>
          <div className="mb-3"><BoardSelect value={board} onChange={(v) => { setBoard(v); setSubject(null); setChapter(null); }} /></div>
          <div className="flex flex-wrap gap-2"><select className={sel} value={cls} onChange={(e) => { setCls(e.target.value); setSubject(null); }}><option value="10">कक्षा 10</option><option value="12">कक्षा 12</option></select>
            {cls === "12" && <select className={sel} value={stream} onChange={(e) => { setStream(e.target.value); setSubject(null); }}><option value="science">Science</option><option value="arts">Arts</option><option value="commerce">Commerce</option></select>}</div>
          <div className="mt-3 space-y-1">{subjects.data?.map((s, i) => (
            <div key={s.id} className={`flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm ${subject === s.id ? "bg-primary-soft" : ""}`}>
              <button className={`flex-1 text-left ${s.is_active ? "" : "opacity-50"}`} onClick={() => { setSubject(s.id); setChapter(null); }}>{s.name_hi}</button>
              <button onClick={() => move("subjects", subjects.data!, i, -1)} aria-label="ऊपर"><ArrowUp className="h-3 w-3" /></button>
              <button onClick={() => move("subjects", subjects.data!, i, 1)} aria-label="नीचे"><ArrowDown className="h-3 w-3" /></button>
              <Switch checked={s.is_active} onCheckedChange={async (v) => { await supabase.from("subjects").update({ is_active: v }).eq("id", s.id); inv(); }} aria-label="सक्रिय" />
            </div>))}</div>
          <Button size="sm" variant="outline" className="mt-3 w-full" onClick={addSubject}><Plus /> विषय जोड़ें</Button>
        </Card>
        <div className="space-y-4">
          {subject && (
            <Card>
              <div className="flex items-center justify-between"><h2 className="font-bold">अध्याय</h2><Button size="sm" onClick={() => setEditCh({ subject_id: subject, title_hi: "", status: "draft", estimated_minutes: 45, sort_order: (chapters.data?.length ?? 0) + 1 })}><Plus /> अध्याय</Button></div>
              <div className="mt-2 divide-y">{chapters.data?.map((c, i) => (
                <div key={c.id} className={`flex items-center gap-2 py-2 text-sm ${chapter === c.id ? "bg-primary-soft" : ""}`}>
                  <span className="w-6 text-muted-foreground">{i + 1}</span>
                  <button className="flex-1 text-left font-semibold" onClick={() => setChapter(c.id)}>{c.title_hi} {c.is_demo && <span className="text-xs text-muted-foreground">(डेमो)</span>}</button>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[11px]">{STATUS_LABEL[c.status]}</span>
                  <button onClick={() => move("chapters", chapters.data!, i, -1)} aria-label="ऊपर"><ArrowUp className="h-3 w-3" /></button>
                  <button onClick={() => move("chapters", chapters.data!, i, 1)} aria-label="नीचे"><ArrowDown className="h-3 w-3" /></button>
                  <button onClick={() => setEditCh(c)} aria-label="बदलें"><Pencil className="h-3.5 w-3.5" /></button>
                  <button onClick={async () => { if (!confirm("अध्याय और उसकी सारी सामग्री हटाएँ?")) return; await supabase.from("chapters").delete().eq("id", c.id); await audit("delete_chapter", "chapters", c.id); inv(); }} aria-label="हटाएँ"><Trash2 className="h-3.5 w-3.5 text-destructive" /></button>
                </div>))}</div>
            </Card>
          )}
          {chapter && <ChapterContent chapterId={chapter} />}
        </div>
      </div>
      <Dialog open={!!editCh} onOpenChange={(o) => !o && setEditCh(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>अध्याय</DialogTitle></DialogHeader>
          {editCh && <ChapterForm v={editCh} onDone={() => { setEditCh(null); inv(); }} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ChapterForm({ v, onDone }: { v: Record<string, unknown>; onDone: () => void }) {
  const [f, setF] = useState<Record<string, unknown>>(v);
  const s = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  async function save() {
    if (!String(f.title_hi ?? "").trim()) return toast.error("शीर्षक ज़रूरी है");
    const row = { subject_id: f.subject_id as string, title_hi: String(f.title_hi), title_en: (f.title_en as string) || null, overview: (f.overview as string) || null, objectives: (f.objectives as string) || null, estimated_minutes: Number(f.estimated_minutes) || 45, sort_order: Number(f.sort_order) || 0, status: f.status as never, source_reference: (f.source_reference as string) || null };
    const { error } = f.id ? await supabase.from("chapters").update(row).eq("id", f.id as string) : await supabase.from("chapters").insert(row);
    if (error) return toast.error(error.message);
    await audit(f.id ? "update_chapter" : "create_chapter", "chapters", f.id as string, { status: row.status }); onDone();
  }
  return (
    <div className="space-y-3 text-sm">
      <Input placeholder="शीर्षक (हिंदी)" value={String(f.title_hi ?? "")} onChange={s("title_hi")} />
      <Input placeholder="Title (English)" value={String(f.title_en ?? "")} onChange={s("title_en")} />
      <Textarea placeholder="परिचय / Overview (Markdown)" rows={4} value={String(f.overview ?? "")} onChange={s("overview")} />
      <Textarea placeholder="सीखने के लक्ष्य" rows={3} value={String(f.objectives ?? "")} onChange={s("objectives")} />
      <div className="flex gap-2"><Input type="number" placeholder="मिनट" value={String(f.estimated_minutes ?? 45)} onChange={s("estimated_minutes")} /><select className={sel} value={String(f.status)} onChange={s("status")}>{STATUSES.map((x) => <option key={x} value={x}>{STATUS_LABEL[x]}</option>)}</select></div>
      <Input placeholder="स्रोत / संदर्भ (बोर्ड / पाठ्यपुस्तक / संस्करण)" value={String(f.source_reference ?? "")} onChange={s("source_reference")} />
      <Button onClick={save}>सेव करें</Button>
    </div>
  );
}

function ChapterContent({ chapterId }: { chapterId: string }) {
  const qc = useQueryClient();
  const topics = useQuery({ queryKey: ["adm-topics", chapterId], queryFn: async () => (await supabase.from("topics").select("*").eq("chapter_id", chapterId).order("sort_order")).data ?? [] });
  const notes = useQuery({ queryKey: ["adm-notes", chapterId], queryFn: async () => (await supabase.from("notes").select("*").eq("chapter_id", chapterId).order("created_at")).data ?? [] });
  const cards = useQuery({ queryKey: ["adm-cards", chapterId], queryFn: async () => (await supabase.from("flashcards").select("*").eq("chapter_id", chapterId)).data ?? [] });
  const inv = () => qc.invalidateQueries({ predicate: (q) => String(q.queryKey[0]).startsWith("adm-") });
  const [note, setNote] = useState<Record<string, unknown> | null>(null);
  return (
    <Card>
      <Tabs defaultValue="notes">
        <TabsList><TabsTrigger value="notes">नोट्स</TabsTrigger><TabsTrigger value="topics">टॉपिक</TabsTrigger><TabsTrigger value="cards">फ़्लैशकार्ड</TabsTrigger></TabsList>
        <TabsContent value="notes" className="space-y-2">
          <Button size="sm" onClick={() => setNote({ chapter_id: chapterId, kind: "detailed", medium: "hindi", title: "", body: "", status: "draft" })}><Plus /> नोट</Button>
          {notes.data?.map((n) => <div key={n.id} className="flex items-center gap-2 rounded-lg border p-2 text-sm"><span className="flex-1">{n.title} <span className="text-xs text-muted-foreground">· {n.kind} · {n.medium}</span></span><span className="rounded-full bg-muted px-2 text-[11px]">{STATUS_LABEL[n.status]}</span><button onClick={() => setNote(n)}><Pencil className="h-3.5 w-3.5" /></button><button onClick={async () => { await supabase.from("notes").delete().eq("id", n.id); inv(); }}><Trash2 className="h-3.5 w-3.5 text-destructive" /></button></div>)}
        </TabsContent>
        <TabsContent value="topics" className="space-y-2">
          <Button size="sm" onClick={async () => { const t = prompt("टॉपिक का नाम"); if (t) { await supabase.from("topics").insert({ chapter_id: chapterId, title: t, sort_order: (topics.data?.length ?? 0) + 1 }); inv(); } }}><Plus /> टॉपिक</Button>
          {topics.data?.map((t) => <div key={t.id} className="flex items-center justify-between rounded-lg border p-2 text-sm">{t.title}<button onClick={async () => { await supabase.from("topics").delete().eq("id", t.id); inv(); }}><Trash2 className="h-3.5 w-3.5 text-destructive" /></button></div>)}
        </TabsContent>
        <TabsContent value="cards" className="space-y-2">
          <Button size="sm" onClick={async () => { const f = prompt("सामने (प्रश्न)"); const b = f && prompt("पीछे (उत्तर)"); if (f && b) { await supabase.from("flashcards").insert({ chapter_id: chapterId, front: f, back: b, status: "published" }); inv(); } }}><Plus /> कार्ड</Button>
          {cards.data?.map((c) => <div key={c.id} className="flex items-center justify-between rounded-lg border p-2 text-sm"><span>{c.front} → {c.back}</span><button onClick={async () => { await supabase.from("flashcards").delete().eq("id", c.id); inv(); }}><Trash2 className="h-3.5 w-3.5 text-destructive" /></button></div>)}
        </TabsContent>
      </Tabs>
      <Dialog open={!!note} onOpenChange={(o) => !o && setNote(null)}><DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto"><DialogHeader><DialogTitle>नोट</DialogTitle></DialogHeader>{note && <NoteForm v={note} onDone={() => { setNote(null); inv(); }} />}</DialogContent></Dialog>
    </Card>
  );
}

function NoteForm({ v, onDone }: { v: Record<string, unknown>; onDone: () => void }) {
  const [f, setF] = useState<Record<string, unknown>>(v);
  const [preview, setPreview] = useState(false);
  const s = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  async function upload(file: File, kind: "pdf" | "img") {
    if (file.size > 10e6) return toast.error("10MB से छोटी फ़ाइल");
    const path = `notes/${crypto.randomUUID()}-${file.name.replace(/[^\w.]/g, "_")}`;
    const { error } = await supabase.storage.from("content").upload(path, file);
    if (error) return toast.error(error.message);
    const { data: signed, error: se } = await supabase.storage.from("content").createSignedUrl(path, 60 * 60 * 24 * 365 * 5);
    if (se || !signed) return toast.error("लिंक नहीं बना");
    const url = signed.signedUrl;
    if (kind === "pdf") setF({ ...f, pdf_url: url }); else setF({ ...f, body: `${f.body ?? ""}\n\n![चित्र](${url})\n` });
  }
  async function save() {
    if (!String(f.title ?? "").trim()) return toast.error("शीर्षक ज़रूरी है");
    const row = { chapter_id: f.chapter_id as string, kind: String(f.kind), medium: String(f.medium), title: String(f.title), body: String(f.body ?? ""), pdf_url: (f.pdf_url as string) || null, status: f.status as never, source_reference: (f.source_reference as string) || null, publish_at: (f.publish_at as string) ? new Date(f.publish_at as string).toISOString() : null };
    const { error } = f.id ? await supabase.from("notes").update(row).eq("id", f.id as string) : await supabase.from("notes").insert(row);
    if (error) return toast.error(error.message);
    await audit(f.id ? "update_note" : "create_note", "notes", f.id as string, { status: row.status }); onDone();
  }
  return (
    <div className="space-y-3 text-sm">
      <Input placeholder="शीर्षक" value={String(f.title ?? "")} onChange={s("title")} />
      <div className="flex flex-wrap gap-2">
        <select className={sel} value={String(f.kind)} onChange={s("kind")}><option value="detailed">विस्तृत</option><option value="revision">रिविज़न</option><option value="definitions">परिभाषाएँ</option><option value="formulas">सूत्र</option><option value="key_facts">मुख्य तथ्य</option></select>
        <select className={sel} value={String(f.medium)} onChange={s("medium")}><option value="hindi">हिंदी</option><option value="english">English</option></select>
        <select className={sel} value={String(f.status)} onChange={s("status")}>{STATUSES.map((x) => <option key={x} value={x}>{STATUS_LABEL[x]}</option>)}</select>
        <label className="flex items-center gap-1">शेड्यूल: <input type="datetime-local" className={sel} value={String(f.publish_at ?? "").slice(0, 16)} onChange={s("publish_at")} /></label>
      </div>
      <div className="flex gap-2"><Button size="sm" variant={preview ? "outline" : "default"} onClick={() => setPreview(false)}>लिखें</Button><Button size="sm" variant={preview ? "default" : "outline"} onClick={() => setPreview(true)}>प्रीव्यू</Button></div>
      {preview ? <div className="prose-note min-h-40 rounded-lg border p-3"><ReactMarkdown>{String(f.body ?? "")}</ReactMarkdown></div>
        : <Textarea rows={12} placeholder="Markdown में लिखें: ## शीर्षक, **बोल्ड**, - सूची, सूत्र…" value={String(f.body ?? "")} onChange={s("body")} className="font-mono" />}
      <div className="flex flex-wrap gap-3">
        <label className="cursor-pointer text-primary underline">चित्र अपलोड<input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], "img")} /></label>
        <label className="cursor-pointer text-primary underline">PDF अपलोड<input type="file" accept="application/pdf" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], "pdf")} /></label>
        {f.pdf_url ? <a href={String(f.pdf_url)} target="_blank" rel="noreferrer" className="text-leaf">PDF जुड़ा ✓</a> : null}
      </div>
      <Input placeholder="स्रोत / संदर्भ" value={String(f.source_reference ?? "")} onChange={s("source_reference")} />
      <Button onClick={save}>सेव करें</Button>
    </div>
  );
}
