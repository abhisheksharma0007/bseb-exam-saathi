import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { BoardSelect } from "@/components/app/BoardSelect";
import { Download, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { audit, STATUSES } from "@/lib/admin";
import { STATUS_LABEL } from "@/lib/labels";
import { download, IMPORT_HEADERS, normalizeQ, parseCsv, toCsv, validateRow, type ImportRow, type Resolved } from "@/lib/csv";
import { Card, PageHeader, SourceBadge } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/_authenticated/admin/questions")({ head: () => ({ meta: [{"title": "प्रश्न बैंक प्रबंधन — Bihar Board Exam Saathi Admin"}, {"name": "description", "content": "प्रश्नों का आयात, सत्यापन और प्रकाशन।"}, {"property": "og:title", "content": "प्रश्न बैंक प्रबंधन — Bihar Board Exam Saathi Admin"}, {"property": "og:description", "content": "प्रश्नों का आयात, सत्यापन और प्रकाशन।"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}, {"name": "robots", "content": "noindex"}] }), component: Questions });
const sel = "h-9 rounded-lg border bg-card px-2 text-sm";
const PAGE = 30;
const COLS = "id, chapter_id, subject_id, qtype, question_text, options, difficulty, medium, marks, source_type, source_reference, year, is_vvi, status, model_answer, subjects!inner(name_hi, class_level, stream, board_code)";

function Questions() {
  const qc = useQueryClient();
  const [board, setBoard] = useState("BSEB");
  const [search, setSearch] = useState(""); const [status, setStatus] = useState(""); const [subject, setSubject] = useState(""); const [src, setSrc] = useState(""); const [page, setPage] = useState(0);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [edit, setEdit] = useState<Record<string, unknown> | null>(null);
  const [importing, setImporting] = useState(false);
  const subjects = useQuery({ queryKey: ["all-subj"], queryFn: async () => (await supabase.from("subjects").select("id,name_hi,name_en,class_level,stream,board_code").order("class_level").order("sort_order")).data ?? [] });
  const q = useQuery({
    queryKey: ["adm-q", board, search, status, subject, src, page],
    queryFn: async () => {
      let r = supabase.from("questions").select(COLS, { count: "exact" }).eq("subjects.board_code", board).is("deleted_at", null);
      if (search.trim()) r = r.ilike("question_text", `%${search.trim()}%`);
      if (status) r = r.eq("status", status as never); if (subject) r = r.eq("subject_id", subject); if (src) r = r.eq("source_type", src as never);
      const { data, count, error } = await r.order("created_at", { ascending: false }).range(page * PAGE, page * PAGE + PAGE - 1);
      if (error) throw error; return { rows: data ?? [], count: count ?? 0 };
    },
  });
  const inv = () => qc.invalidateQueries({ queryKey: ["adm-q"] });
  async function bulkStatus(s: string) {
    if (!picked.size) return;
    const { error } = await supabase.from("questions").update({ status: s as never }).in("id", [...picked]);
    if (error) return toast.error(error.message);
    await audit("bulk_status", "questions", undefined, { count: picked.size, status: s }); setPicked(new Set()); inv(); toast.success("अपडेट हुआ");
  }
  async function openEdit(row: Record<string, unknown>) {
    const { data } = await supabase.rpc("admin_question_answers", { _ids: [row.id as string] });
    setEdit({ ...row, correct_index: data?.[0]?.correct_index ?? 0, explanation: data?.[0]?.explanation ?? "" });
  }
  return (
    <div>
      <PageHeader title="प्रश्न बैंक" action={<div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => setImporting(true)}><Upload /> CSV/Excel इंपोर्ट</Button><Button size="sm" onClick={() => setEdit({ qtype: "mcq", options: ["", "", "", ""], correct_index: 0, difficulty: "medium", medium: "hindi", marks: 1, source_type: "practice", status: "draft", is_vvi: false })}><Plus /> प्रश्न</Button></div>} />
      <div className="mb-3 flex flex-wrap gap-2">
        <BoardSelect value={board} onChange={(b) => { setBoard(b); setSubject(""); setPage(0); setPicked(new Set()); }} />
        <Input placeholder="खोजें" value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} className="h-9 w-52" />
        <select className={sel} value={subject} onChange={(e) => setSubject(e.target.value)}><option value="">सभी विषय</option>{subjects.data?.filter((s) => s.board_code === board).map((s) => <option key={s.id} value={s.id}>{s.board_code} · {s.class_level} {s.stream ?? ""} · {s.name_hi}</option>)}</select>
        <select className={sel} value={status} onChange={(e) => setStatus(e.target.value)}><option value="">सभी स्थिति</option>{STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</select>
        <select className={sel} value={src} onChange={(e) => setSrc(e.target.value)}><option value="">सभी स्रोत</option>{["official_pyq", "official_model", "practice", "ai_generated", "demo"].map((s) => <option key={s} value={s}>{s}</option>)}</select>
      </div>
      {picked.size > 0 && <Card className="mb-3 flex flex-wrap items-center gap-2 py-3 text-sm">{picked.size} चुने: {STATUSES.map((s) => <Button key={s} size="sm" variant="outline" onClick={() => bulkStatus(s)}>{STATUS_LABEL[s]}</Button>)}<Button size="sm" variant="destructive" onClick={async () => { await supabase.from("questions").update({ deleted_at: new Date().toISOString() }).in("id", [...picked]); await audit("bulk_delete", "questions", undefined, { count: picked.size }); setPicked(new Set()); inv(); }}>हटाएँ</Button></Card>}
      <Card className="divide-y p-0">
        {q.data?.rows.map((r) => (
          <div key={r.id} className="flex items-start gap-3 p-3 text-sm">
            <Checkbox checked={picked.has(r.id)} onCheckedChange={(v) => { const n = new Set(picked); v ? n.add(r.id) : n.delete(r.id); setPicked(n); }} aria-label="चुनें" />
            <div className="flex-1">
              <p className="font-medium">{r.question_text}</p>
              <div className="mt-1 flex flex-wrap gap-2 text-xs text-muted-foreground"><SourceBadge type={r.source_type} year={r.year} />{(r.subjects as { name_hi: string } | null)?.name_hi} · {r.qtype} · {r.difficulty}{r.is_vvi && " · VVI"}<span className="rounded-full bg-muted px-2">{STATUS_LABEL[r.status]}</span></div>
            </div>
            <button onClick={() => openEdit(r)} aria-label="बदलें"><Pencil className="h-4 w-4" /></button>
          </div>
        ))}
        {q.data?.rows.length === 0 && <p className="p-6 text-center text-muted-foreground">कोई प्रश्न नहीं</p>}
      </Card>
      <div className="mt-3 flex items-center gap-3 text-sm"><Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>पिछला</Button>{page + 1}/{Math.max(1, Math.ceil((q.data?.count ?? 0) / PAGE))} · कुल {q.data?.count ?? 0}<Button size="sm" variant="outline" disabled={(page + 1) * PAGE >= (q.data?.count ?? 0)} onClick={() => setPage(page + 1)}>अगला</Button></div>
      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}><DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto"><DialogHeader><DialogTitle>प्रश्न</DialogTitle></DialogHeader>{edit && <QuestionForm v={edit} subjects={subjects.data ?? []} onDone={() => { setEdit(null); inv(); }} />}</DialogContent></Dialog>
      <Dialog open={importing} onOpenChange={setImporting}><DialogContent className="max-h-[90vh] max-w-5xl overflow-y-auto"><DialogHeader><DialogTitle>प्रश्न इंपोर्ट</DialogTitle></DialogHeader><Importer onDone={() => { setImporting(false); inv(); }} /></DialogContent></Dialog>
    </div>
  );
}

function QuestionForm({ v, subjects, onDone }: { v: Record<string, unknown>; subjects: { id: string; name_hi: string; class_level: number; stream: string | null; board_code: string }[]; onDone: () => void }) {
  const [f, setF] = useState<Record<string, unknown>>(v);
  const opts = (f.options as string[]) ?? ["", "", "", ""];
  const chapters = useQuery({ queryKey: ["qf-ch", f.subject_id], enabled: !!f.subject_id, queryFn: async () => (await supabase.from("chapters").select("id,title_hi").eq("subject_id", f.subject_id as string).order("sort_order")).data ?? [] });
  const s = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  async function save() {
    if (!f.subject_id || !String(f.question_text ?? "").trim()) return toast.error("विषय और प्रश्न ज़रूरी");
    const isMcq = f.qtype === "mcq";
    if (isMcq && opts.some((o) => !o.trim())) return toast.error("चारों विकल्प भरें");
    if ((f.source_type === "official_pyq" || f.source_type === "official_model") && (!f.year || !f.source_reference)) return toast.error("आधिकारिक प्रश्न के लिए स्रोत और वर्ष ज़रूरी");
    const row = { subject_id: f.subject_id as string, chapter_id: (f.chapter_id as string) || null, qtype: String(f.qtype), question_text: String(f.question_text).trim(), options: isMcq ? opts : [], correct_index: isMcq ? Number(f.correct_index) : null, explanation: (f.explanation as string) || null, model_answer: (f.model_answer as string) || null, difficulty: String(f.difficulty), medium: String(f.medium), marks: Number(f.marks) || 1, source_type: f.source_type as never, source_reference: (f.source_reference as string) || null, year: f.year ? Number(f.year) : null, is_vvi: !!f.is_vvi, status: f.status as never };
    const { error } = f.id ? await supabase.from("questions").update(row).eq("id", f.id as string) : await supabase.from("questions").insert(row);
    if (error) return toast.error(error.message.includes("fingerprint") ? "यह प्रश्न पहले से मौजूद है (डुप्लिकेट)" : error.message);
    await audit(f.id ? "update_question" : "create_question", "questions", f.id as string, { status: row.status }); onDone();
  }
  return (
    <div className="space-y-3 text-sm">
      <div className="flex flex-wrap gap-2">
        <select className={sel} value={String(f.subject_id ?? "")} onChange={s("subject_id")}><option value="">विषय</option>{subjects.map((x) => <option key={x.id} value={x.id}>{x.board_code} · {x.class_level} {x.stream ?? ""} · {x.name_hi}</option>)}</select>
        <select className={sel} value={String(f.chapter_id ?? "")} onChange={s("chapter_id")}><option value="">अध्याय (वैकल्पिक)</option>{chapters.data?.map((c) => <option key={c.id} value={c.id}>{c.title_hi}</option>)}</select>
        <select className={sel} value={String(f.qtype)} onChange={s("qtype")}><option value="mcq">MCQ</option><option value="short">लघु</option><option value="long">दीर्घ</option></select>
      </div>
      <Textarea placeholder="प्रश्न" value={String(f.question_text ?? "")} onChange={s("question_text")} />
      {f.qtype === "mcq" ? (
        <div className="space-y-2">{opts.map((o, i) => (
          <div key={i} className="flex items-center gap-2"><input type="radio" name="ci" checked={Number(f.correct_index) === i} onChange={() => setF({ ...f, correct_index: i })} aria-label={`सही उत्तर ${"ABCD"[i]}`} /><span className="font-bold">{"ABCD"[i]}</span><Input value={o} onChange={(e) => { const n = [...opts]; n[i] = e.target.value; setF({ ...f, options: n }); }} /></div>
        ))}<Textarea placeholder="व्याख्या" value={String(f.explanation ?? "")} onChange={s("explanation")} /></div>
      ) : <Textarea placeholder="आदर्श उत्तर / हल (Markdown)" rows={5} value={String(f.model_answer ?? "")} onChange={s("model_answer")} />}
      <div className="flex flex-wrap gap-2">
        <select className={sel} value={String(f.difficulty)} onChange={s("difficulty")}><option value="easy">आसान</option><option value="medium">मध्यम</option><option value="hard">कठिन</option></select>
        <select className={sel} value={String(f.medium)} onChange={s("medium")}><option value="hindi">हिंदी</option><option value="english">English</option></select>
        <Input className="w-20" type="number" placeholder="अंक" value={String(f.marks ?? 1)} onChange={s("marks")} />
        <select className={sel} value={String(f.source_type)} onChange={s("source_type")}><option value="practice">अभ्यास</option><option value="official_pyq">आधिकारिक PYQ</option><option value="official_model">आधिकारिक मॉडल</option><option value="ai_generated">AI-निर्मित</option><option value="demo">डेमो</option></select>
        <Input className="w-24" placeholder="वर्ष" value={String(f.year ?? "")} onChange={s("year")} />
        <label className="flex items-center gap-1"><Checkbox checked={!!f.is_vvi} onCheckedChange={(x) => setF({ ...f, is_vvi: !!x })} /> VVI</label>
        <select className={sel} value={String(f.status)} onChange={s("status")}>{STATUSES.map((x) => <option key={x} value={x}>{STATUS_LABEL[x]}</option>)}</select>
      </div>
      <Input placeholder="स्रोत / संदर्भ" value={String(f.source_reference ?? "")} onChange={s("source_reference")} />
      <div className="flex gap-2"><Button onClick={save}>सेव करें</Button>{!!f.id && <Button variant="ghost" className="text-destructive" onClick={async () => { await supabase.from("questions").update({ deleted_at: new Date().toISOString() }).eq("id", f.id as string); await audit("delete_question", "questions", f.id as string); onDone(); }}><Trash2 /> हटाएँ</Button>}</div>
    </div>
  );
}

function Importer({ onDone }: { onDone: () => void }) {
  const [board, setBoard] = useState("BSEB");
  const [rows, setRows] = useState<Resolved[]>([]);
  const [skip, setSkip] = useState<Set<number>>(new Set());
  const [status, setStatus] = useState("draft");
  const [busy, setBusy] = useState(false);
  function template() {
    download("question-import-template.csv", toCsv([[...IMPORT_HEADERS], ["10", "", "Mathematics", "", "mcq", "2 + 2 = ?", "3", "4", "5", "6", "B", "2 और 2 का योग 4 है", "", "easy", "hindi", "1", "practice", "", "", "false"], ["12", "science", "Physics", "", "short", "ओम का नियम लिखें।", "", "", "", "", "", "", "V = IR …", "medium", "hindi", "2", "practice", "", "", "true"]]));
  }
  async function load(file: File) {
    let table: string[][];
    if (/\.xlsx?$/i.test(file.name)) {
      const XLSX = await import("xlsx");
      const wb = XLSX.read(await file.arrayBuffer());
      table = XLSX.utils.sheet_to_json<string[]>(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: "" }) as string[][];
    } else table = parseCsv(await file.text());
    const [head, ...body] = table;
    const idx = IMPORT_HEADERS.map((h) => head.map((x) => String(x).trim()).indexOf(h));
    if (idx.some((i) => i < 0)) return toast.error("हेडर गलत हैं — टेम्पलेट डाउनलोड करें");
    if (body.length > 5000) return toast.error("एक बार में अधिकतम 5000 पंक्तियाँ");
    const parsed = body.map((r) => Object.fromEntries(IMPORT_HEADERS.map((h, i) => [h, String(r[idx[i]] ?? "").trim()])) as ImportRow);
    const [{ data: subjects }, { data: chapters }] = await Promise.all([supabase.from("subjects").select("id,class_level,stream,name_en,board_code").eq("board_code", board), supabase.from("chapters").select("id,subject_id,title_hi")]);
    const res = parsed.map((r) => validateRow(r, subjects ?? [], chapters ?? [], board));
    const sids = [...new Set(res.map((r) => r.subject_id).filter(Boolean))] as string[];
    const existing = new Set<string>();
    for (const sid of sids) { const { data } = await supabase.from("questions").select("question_text").eq("subject_id", sid).is("deleted_at", null).limit(20000); (data ?? []).forEach((d) => existing.add(sid + normalizeQ(d.question_text))); }
    const seen = new Set<string>();
    res.forEach((r) => { if (!r.subject_id) return; const k = r.subject_id + normalizeQ(r.row.question_text); if (existing.has(k) || seen.has(k)) { r.duplicate = true; r.errors.push("डुप्लिकेट प्रश्न"); } seen.add(k); });
    setRows(res); setSkip(new Set());
  }
  const good = rows.filter((r, i) => r.errors.length === 0 && !skip.has(i));
  async function commit() {
    setBusy(true);
    const payload = good.map(({ row: r, subject_id, chapter_id }) => {
      const mcq = (r.qtype || "mcq").toLowerCase() === "mcq";
      return { subject_id: subject_id!, chapter_id: chapter_id ?? null, qtype: (r.qtype || "mcq").toLowerCase(), question_text: r.question_text, options: mcq ? [r.option_a, r.option_b, r.option_c, r.option_d] : [], correct_index: mcq ? "ABCD".indexOf(r.correct.toUpperCase()) : null, explanation: r.explanation || null, model_answer: r.model_answer || null, difficulty: (r.difficulty || "medium").toLowerCase(), medium: r.medium || "hindi", marks: Number(r.marks) || 1, source_type: (r.source_type || "practice") as never, source_reference: r.source_reference || null, year: r.year ? Number(r.year) : null, is_vvi: /^(true|1|yes|हाँ)$/i.test(r.is_vvi), status: status as never };
    });
    for (let i = 0; i < payload.length; i += 500) {
      const { error } = await supabase.from("questions").insert(payload.slice(i, i + 500));
      if (error) { setBusy(false); return toast.error(`पंक्ति ${i + 1} से त्रुटि: ${error.message}`); }
    }
    await audit("import_questions", "questions", undefined, { count: payload.length, status });
    setBusy(false); toast.success(`${payload.length} प्रश्न इंपोर्ट हुए`); onDone();
  }
  const bad = rows.filter((r) => r.errors.length);
  return (
    <div className="space-y-3 text-sm">
      <div className="flex flex-wrap gap-2">
        <BoardSelect value={board} onChange={(b) => { setBoard(b); setRows([]); setSkip(new Set()); }} />
        <Button size="sm" variant="outline" onClick={template}><Download /> टेम्पलेट</Button>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-primary px-3 py-1.5 font-semibold text-primary-foreground"><Upload className="h-4 w-4" /> फ़ाइल चुनें (.csv / .xlsx)<input type="file" hidden accept=".csv,.xlsx,.xls" onChange={(e) => e.target.files?.[0] && load(e.target.files[0])} /></label>
      </div>
      {rows.length > 0 && (
        <>
          <p>कुल {rows.length} · सही {rows.length - bad.length} · त्रुटि {bad.length} · इंपोर्ट होंगे <strong>{good.length}</strong></p>
          {bad.length > 0 && <Button size="sm" variant="ghost" onClick={() => download("import-errors.csv", toCsv([[...IMPORT_HEADERS, "errors"], ...bad.map((b) => [...IMPORT_HEADERS.map((h) => b.row[h]), b.errors.join("; ")])]))}>त्रुटि रिपोर्ट डाउनलोड करें (सुधार कर फिर अपलोड करें)</Button>}
          <div className="max-h-96 overflow-auto rounded-lg border">
            <table className="w-full text-xs"><thead className="sticky top-0 bg-muted"><tr><th className="p-2">#</th><th>शामिल</th><th className="text-left">प्रश्न</th><th>विषय</th><th>उत्तर</th><th className="text-left">त्रुटि</th></tr></thead>
              <tbody>{rows.map((r, i) => (
                <tr key={i} className={`border-t ${r.errors.length ? "bg-destructive/5" : ""}`}>
                  <td className="p-2">{i + 2}</td><td className="text-center"><Checkbox disabled={r.errors.length > 0} checked={!r.errors.length && !skip.has(i)} onCheckedChange={(v) => { const n = new Set(skip); v ? n.delete(i) : n.add(i); setSkip(n); }} /></td>
                  <td className="max-w-xs truncate">{r.row.question_text}</td><td>{r.row.subject_en}</td><td className="text-center">{r.row.correct}</td><td className="text-destructive">{r.errors.join("; ")}</td>
                </tr>))}</tbody></table>
          </div>
          <div className="flex items-center gap-2">इंपोर्ट स्थिति: <select className={sel} value={status} onChange={(e) => setStatus(e.target.value)}>{STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</select>
            <Button disabled={!good.length || busy} onClick={commit}>{busy ? "इंपोर्ट हो रहा है…" : `${good.length} प्रश्न इंपोर्ट करें`}</Button></div>
        </>
      )}
    </div>
  );
}
