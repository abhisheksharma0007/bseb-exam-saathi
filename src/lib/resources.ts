import type { Database } from "@/integrations/supabase/types";

export type Resource = Database["public"]["Tables"]["academic_resources"]["Row"];
export const RESOURCE_KINDS = { syllabus: "पाठ्यक्रम", sample: "सैंपल पेपर", marking: "हल / अंकन योजना", past_papers: "पिछले वर्ष के पेपर", textbook: "पाठ्यपुस्तक", video: "वीडियो क्लास", notes: "नोट्स" } as const;
export type ResourceKind = keyof typeof RESOURCE_KINDS;

export function selectedScopeIds(ids: string[], selected: string) {
  return selected ? ids.includes(selected) ? [selected] : [] : ids;
}

export function filterResources(rows: Resource[], scope: { board: string; classLevel: number | null; subjects: string[] }, filters: { subject?: string; kind?: string; session?: string; search?: string; medium?: string } = {}) {
  const search = filters.search?.trim().toLocaleLowerCase() ?? "";
  return rows.filter((r) => r.status === "published" && r.board_code === scope.board && r.class_level === scope.classLevel
    && (!r.subject_name || scope.subjects.includes(r.subject_name))
    && (!filters.subject || !r.subject_name || r.subject_name === filters.subject)
    && (!filters.kind || r.kind === filters.kind)
    && (!filters.session || !r.session_label || r.session_label === filters.session)
    && (!filters.medium || r.medium === filters.medium)
    && (!search || `${r.title} ${r.subject_name ?? ""} ${r.publisher}`.toLocaleLowerCase().includes(search)));
}

export function safeResourceUrl(value: string) {
  try { const u = new URL(value); return u.protocol === "https:" && !u.username && !u.password; } catch { return false; }
}

export function resourceError(r: { title: string; url: string; source_url: string; publisher: string; is_official: boolean; verified_on: string | null; session_label: string | null; subject_name: string | null }, validSubjects: string[]) {
  if (!r.title.trim() || !r.publisher.trim()) return "शीर्षक और प्रकाशक लिखें";
  if (!safeResourceUrl(r.url) || !safeResourceUrl(r.source_url)) return "सही HTTPS सामग्री और स्रोत लिंक दें";
  if (r.subject_name && !validSubjects.includes(r.subject_name)) return "चुने हुए बोर्ड और कक्षा का विषय चुनें";
  if (r.session_label && !/^20\d{2}-\d{2}$/.test(r.session_label)) return "सत्र जैसे 2026-27 लिखें";
  if (r.verified_on && (Number.isNaN(Date.parse(r.verified_on)) || !/^\d{4}-\d{2}-\d{2}$/.test(r.verified_on))) return "सही सत्यापन तारीख दें";
  if (r.is_official && !r.verified_on) return "आधिकारिक सामग्री की सत्यापन तारीख दें";
  if (r.is_official) {
    const host = new URL(r.source_url).hostname;
    if (!["cbseacademic.nic.in", "www.cbse.gov.in", "ncert.nic.in", "ciet.ncert.gov.in", "epathshala.nic.in"].includes(host)) return "इस स्रोत को आधिकारिक न बताएं; साझा सामग्री के रूप में जोड़ें";
  }
  return null;
}