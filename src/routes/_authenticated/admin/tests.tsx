import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { BoardSelect } from "@/components/app/BoardSelect";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { audit, STATUSES } from "@/lib/admin";
import { STATUS_LABEL } from "@/lib/labels";
import { Card, PageHeader } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/_authenticated/admin/tests")({ head: () => ({ meta: [{"title": "मॉक टेस्ट प्रबंधन — Bihar Board Exam Saathi Admin"}, {"name": "description", "content": "मॉक टेस्ट तैयार करें और परिणाम देखें।"}, {"property": "og:title", "content": "मॉक टेस्ट प्रबंधन — Bihar Board Exam Saathi Admin"}, {"property": "og:description", "content": "मॉक टेस्ट तैयार करें और परिणाम देखें।"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}, {"name": "robots", "content": "noindex"}] }), component: Tests });
const sel = "h-9 rounded-lg border bg-card px-2 text-sm";

function Tests() {
  const qc = useQueryClient();
  const [edit, setEdit] = useState<Record<string, unknown> | null>(null);
  const [results, setResults] = useState<string | null>(null);
  const tests = useQuery({ queryKey: ["adm-tests"], queryFn: async () => (await supabase.from("tests").select("*, subjects(name_hi), test_questions(count)").order("created_at", { ascending: false })).data ?? [] });
  return (
    <div>
      <PageHeader title="मॉक टेस्ट बिल्डर" action={<Button size="sm" onClick={() => setEdit({ board_code: "BSEB", title: "", class_level: 10, test_type: "subject", duration_minutes: 30, marks_per_question: 1, negative_marks: 0, max_attempts: 3, status: "draft" })}><Plus /> नया टेस्ट</Button>} />
      <div className="space-y-2">{tests.data?.map((t) => (
        <Card key={t.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
          <div className="flex-1"><p className="font-bold">{t.title}</p><p className="text-xs text-muted-foreground">{t.board_code} · कक्षा {t.class_level} {t.stream ?? ""} · {(t.subjects as { name_hi: string } | null)?.name_hi ?? "मिक्स"} · {t.test_type} · {t.duration_minutes} मिनट · {(t.test_questions as unknown as { count: number }[])[0]?.count ?? 0} प्रश्न</p></div>
          <span className="rounded-full bg-muted px-2 text-[11px]">{STATUS_LABEL[t.status]}</span>
          <Button size="sm" variant="ghost" onClick={() => setResults(t.id)}>रिज़ल्ट</Button>
          <Button size="sm" variant="outline" onClick={() => setEdit(t)}>बदलें</Button>
        </Card>))}</div>
      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}><DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto"><DialogHeader><DialogTitle>टेस्ट</DialogTitle></DialogHeader>{edit && <TestForm v={edit} onDone={() => { setEdit(null); qc.invalidateQueries({ queryKey: ["adm-tests"] }); }} />}</DialogContent></Dialog>
      <Dialog open={!!results} onOpenChange={(o) => !o && setResults(null)}><DialogContent className="max-h-[85vh] overflow-y-auto"><DialogHeader><DialogTitle>रिज़ल्ट</DialogTitle></DialogHeader>{results && <TestResults id={results} />}</DialogContent></Dialog>
    </div>
  );
}

function TestResults({ id }: { id: string }) {
  const q = useQuery({ queryKey: ["adm-tr", id], queryFn: async () => {
    const { data } = await supabase.from("test_attempts").select("user_id,score,total,correct,submitted_at").eq("test_id", id).not("submitted_at", "is", null).order("score", { ascending: false }).limit(200);
    const ids = [...new Set((data ?? []).map((d) => d.user_id))];
    const { data: p } = ids.length ? await supabase.from("profiles").select("id,full_name").in("id", ids) : { data: [] };
    return (data ?? []).map((d) => ({ ...d, name: p?.find((x) => x.id === d.user_id)?.full_name ?? "—" }));
  } });
  const avg = q.data?.length ? (q.data.reduce((s, r) => s + Number(r.score), 0) / q.data.length).toFixed(1) : "—";
  return <div className="text-sm"><p className="mb-2">प्रयास: {q.data?.length ?? 0} · औसत स्कोर: {avg}</p>{q.data?.map((r, i) => <p key={i} className="flex justify-between border-t py-1"><span>{r.name}</span><span>{r.score}/{r.total}</span></p>)}</div>;
}

function TestForm({ v, onDone }: { v: Record<string, unknown>; onDone: () => void }) {
  const [f, setF] = useState<Record<string, unknown>>(v);
  const [chosen, setChosen] = useState<Set<string> | null>(null);
  const subjects = useQuery({ queryKey: ["tf-subj", f.board_code, f.class_level, f.stream], queryFn: async () => { let q = supabase.from("subjects").select("id,name_hi").eq("board_code", String(f.board_code ?? "BSEB")).eq("class_level", Number(f.class_level)); q = Number(f.class_level) === 12 ? q.eq("stream", String(f.stream ?? "science")) : q.is("stream", null); return (await q).data ?? []; } });
  const chapters = useQuery({ queryKey: ["tf-ch", f.subject_id], enabled: !!f.subject_id, queryFn: async () => (await supabase.from("chapters").select("id,title_hi").eq("subject_id", f.subject_id as string)).data ?? [] });
  const [chapterFilter, setChapterFilter] = useState("");
  const pool = useQuery({ queryKey: ["tf-pool", f.subject_id, chapterFilter], enabled: !!f.subject_id, queryFn: async () => { let q = supabase.from("questions").select("id,question_text,difficulty,status,chapter_id").eq("subject_id", f.subject_id as string).eq("qtype", "mcq").is("deleted_at", null); if (chapterFilter) q = q.eq("chapter_id", chapterFilter); return (await q.limit(500)).data ?? []; } });
  const existing = useQuery({ queryKey: ["tf-existing", f.id], enabled: !!f.id, queryFn: async () => { const s = new Set(((await supabase.from("test_questions").select("question_id").eq("test_id", f.id as string)).data ?? []).map((x) => x.question_id)); setChosen(s); return s; } });
  const picked = chosen ?? existing.data ?? new Set<string>();
  const s = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  async function save() {
    if (!String(f.title ?? "").trim()) return toast.error("शीर्षक ज़रूरी");
    const row = { board_code: String(f.board_code ?? "BSEB"), title: String(f.title), description: (f.description as string) || null, class_level: Number(f.class_level), stream: Number(f.class_level) === 12 ? String(f.stream ?? "science") : null, subject_id: (f.subject_id as string) || null, test_type: String(f.test_type), duration_minutes: Number(f.duration_minutes) || 30, marks_per_question: Number(f.marks_per_question) || 1, negative_marks: Number(f.negative_marks) || 0, max_attempts: Number(f.max_attempts) || 1, starts_at: (f.starts_at as string) ? new Date(f.starts_at as string).toISOString() : null, status: f.status as never };
    const { data, error } = f.id ? await supabase.from("tests").update(row).eq("id", f.id as string).select("id").single() : await supabase.from("tests").insert(row).select("id").single();
    if (error) return toast.error(error.message);
    await supabase.from("test_questions").delete().eq("test_id", data.id);
    if (picked.size) await supabase.from("test_questions").insert([...picked].map((qid, i) => ({ test_id: data.id, question_id: qid, sort_order: i + 1 })));
    await audit(f.id ? "update_test" : "create_test", "tests", data.id, { questions: picked.size, status: row.status }); onDone();
  }
  return (
    <div className="space-y-3 text-sm">
      <BoardSelect value={String(f.board_code ?? "BSEB")} onChange={(board_code) => { setF({ ...f, board_code, subject_id: null }); setChosen(new Set()); setChapterFilter(""); }} />
      <Input placeholder="टेस्ट का नाम" value={String(f.title ?? "")} onChange={s("title")} />
      <Input placeholder="विवरण" value={String(f.description ?? "")} onChange={s("description")} />
      <div className="flex flex-wrap gap-2">
        <select className={sel} value={String(f.class_level)} onChange={s("class_level")}><option value="10">कक्षा 10</option><option value="12">कक्षा 12</option></select>
        {Number(f.class_level) === 12 && <select className={sel} value={String(f.stream ?? "science")} onChange={s("stream")}><option value="science">Science</option><option value="arts">Arts</option><option value="commerce">Commerce</option></select>}
        <select className={sel} value={String(f.subject_id ?? "")} onChange={s("subject_id")}><option value="">विषय</option>{subjects.data?.map((x) => <option key={x.id} value={x.id}>{x.name_hi}</option>)}</select>
        <select className={sel} value={String(f.test_type)} onChange={s("test_type")}>{[["full", "फुल"], ["subject", "विषय"], ["chapter", "अध्याय"], ["model", "मॉडल पेपर"], ["pyq", "PYQ पेपर"], ["custom", "कस्टम"]].map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <label>मिनट<Input type="number" value={String(f.duration_minutes)} onChange={s("duration_minutes")} /></label>
        <label>अंक/प्रश्न<Input type="number" step="0.25" value={String(f.marks_per_question)} onChange={s("marks_per_question")} /></label>
        <label>नेगेटिव<Input type="number" step="0.25" value={String(f.negative_marks)} onChange={s("negative_marks")} /></label>
        <label>प्रयास<Input type="number" value={String(f.max_attempts)} onChange={s("max_attempts")} /></label>
      </div>
      <div className="flex flex-wrap gap-2"><label className="flex items-center gap-1">शेड्यूल<input type="datetime-local" className={sel} value={String(f.starts_at ?? "").slice(0, 16)} onChange={s("starts_at")} /></label>
        <select className={sel} value={String(f.status)} onChange={s("status")}>{STATUSES.map((x) => <option key={x} value={x}>{STATUS_LABEL[x]}</option>)}</select></div>
      {!!f.subject_id && (
        <div className="rounded-lg border p-2">
          <div className="mb-2 flex items-center gap-2"><strong>प्रश्न चुनें ({picked.size})</strong><select className={sel} value={chapterFilter} onChange={(e) => setChapterFilter(e.target.value)}><option value="">सभी अध्याय</option>{chapters.data?.map((c) => <option key={c.id} value={c.id}>{c.title_hi}</option>)}</select>
            <Button size="sm" variant="ghost" onClick={() => setChosen(new Set([...picked, ...(pool.data ?? []).filter((q) => q.status === "published").map((q) => q.id)]))}>सभी प्रकाशित जोड़ें</Button></div>
          <div className="max-h-64 space-y-1 overflow-y-auto">{pool.data?.map((q) => (
            <label key={q.id} className="flex items-start gap-2"><Checkbox checked={picked.has(q.id)} onCheckedChange={(x) => { const n = new Set(picked); x ? n.add(q.id) : n.delete(q.id); setChosen(n); }} /><span className={q.status !== "published" ? "opacity-50" : ""}>{q.question_text} <span className="text-xs text-muted-foreground">({q.difficulty}{q.status !== "published" ? ", अप्रकाशित" : ""})</span></span></label>
          ))}</div>
        </div>
      )}
      <Button onClick={save}>सेव करें</Button>
    </div>
  );
}
