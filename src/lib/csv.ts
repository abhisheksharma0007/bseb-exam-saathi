export function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let cell = ""; let q = false;
  text = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim()));
}
export const toCsv = (rows: (string | number | null | undefined)[][]) => "\uFEFF" + rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
export function download(name: string, content: string, type = "text/csv") { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([content], { type })); a.download = name; a.click(); }
export const normalizeQ = (s: string) => s.toLowerCase().replace(/\s+/g, "");

export const IMPORT_HEADERS = ["class_level", "stream", "subject_en", "chapter_title_hi", "qtype", "question_text", "option_a", "option_b", "option_c", "option_d", "correct", "explanation", "model_answer", "difficulty", "medium", "marks", "source_type", "source_reference", "year", "is_vvi"] as const;
export type ImportRow = Record<(typeof IMPORT_HEADERS)[number], string>;

export type Resolved = { row: ImportRow; errors: string[]; subject_id?: string; chapter_id?: string | null; duplicate?: boolean };

const SOURCES = ["official_pyq", "official_model", "practice", "ai_generated", "demo"];
export function validateRow(r: ImportRow, subjects: { id: string; class_level: number; stream: string | null; name_en: string; board_code?: string }[], chapters: { id: string; subject_id: string; title_hi: string }[], board = "BSEB"): Resolved {
  const errors: string[] = [];
  const cls = Number(r.class_level);
  if (cls !== 10 && cls !== 12) errors.push("class_level 10 या 12 हो");
  const stream = (r.stream || "").trim().toLowerCase() || null;
  if (cls === 12 && !["science", "arts", "commerce"].includes(stream ?? "")) errors.push("stream गलत");
  const subj = subjects.find((s) => (s.board_code ?? "BSEB") === board && s.class_level === cls && (cls === 10 ? s.stream === null : s.stream === stream) && s.name_en.toLowerCase() === (r.subject_en || "").trim().toLowerCase());
  if (!subj) errors.push(`विषय "${r.subject_en}" नहीं मिला`);
  let chapter_id: string | null = null;
  if (r.chapter_title_hi?.trim() && subj) {
    const ch = chapters.find((c) => c.subject_id === subj.id && c.title_hi.trim() === r.chapter_title_hi.trim());
    if (!ch) errors.push(`अध्याय "${r.chapter_title_hi}" नहीं मिला`); else chapter_id = ch.id;
  }
  const qtype = (r.qtype || "mcq").trim().toLowerCase();
  if (!["mcq", "short", "long"].includes(qtype)) errors.push("qtype mcq/short/long हो");
  if (!r.question_text?.trim()) errors.push("प्रश्न खाली है");
  if (qtype === "mcq") {
    if (![r.option_a, r.option_b, r.option_c, r.option_d].every((o) => o?.trim())) errors.push("चारों विकल्प ज़रूरी");
    if (!/^[ABCD]$/i.test((r.correct || "").trim())) errors.push("correct A/B/C/D हो");
  }
  if (r.difficulty && !["easy", "medium", "hard"].includes(r.difficulty.trim().toLowerCase())) errors.push("difficulty गलत");
  if (r.source_type && !SOURCES.includes(r.source_type.trim())) errors.push("source_type गलत");
  if ((r.source_type === "official_pyq" || r.source_type === "official_model") && (!r.source_reference?.trim() || !r.year?.trim())) errors.push("आधिकारिक प्रश्न के लिए स्रोत और वर्ष ज़रूरी");
  if (r.year && !/^(19|20)\d{2}$/.test(r.year.trim())) errors.push("year गलत");
  return { row: r, errors, subject_id: subj?.id, chapter_id };
}
