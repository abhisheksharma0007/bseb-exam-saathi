import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ExternalLink, Search, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { academicScope } from "@/lib/academics";
import { subjectsQuery } from "@/lib/queries";
import { resourcesQuery } from "@/lib/resource-queries";
import { filterResources, RESOURCE_KINDS, type Resource } from "@/lib/resources";
import { subjectIcon, ICONS3D } from "@/lib/icons3d";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Empty, ErrorBox } from "./ui";

function useResources() {
  const { profile } = useAuth();
  const scope = academicScope(profile);
  const subjects = useQuery(subjectsQuery(profile));
  const resources = useQuery(resourcesQuery(scope.board, scope.classLevel));
  return { profile, scope: { ...scope, subjects: subjects.data?.map((s) => s.name_en) ?? [] }, subjects, resources };
}

export function ResourceEntry({ resource: r }: { resource: Resource }) {
  const illustration = r.subject_name ? subjectIcon(r.subject_name, "").src : r.kind === "video" ? ICONS3D.ai : ICONS3D.pyq;
  return <article className="flex min-w-0 flex-col rounded-lg border bg-card p-4 shadow-card">
    <div className="mb-3 flex items-start gap-3">
      <img src={illustration} width={52} height={52} loading="lazy" alt="" className="h-12 w-12 shrink-0 object-contain" />
      <div className="min-w-0"><p className="text-xs font-semibold text-primary">{RESOURCE_KINDS[r.kind as keyof typeof RESOURCE_KINDS]}{r.session_label ? ` · ${r.session_label}` : ""}</p><h3 className="mt-1 break-words font-bold leading-snug">{r.title}</h3></div>
    </div>
    <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><span className={`inline-flex items-center gap-1 ${r.is_official ? "text-leaf" : "text-muted-foreground"}`}>{r.is_official && <ShieldCheck className="h-3.5 w-3.5" />}{r.is_official ? "आधिकारिक स्रोत" : "साझा अध्ययन सामग्री"}</span><span>{r.publisher}</span><span>{r.medium === "hindi" ? "हिंदी संस्करण" : r.medium === "english" ? "English" : "प्रकाशक का संस्करण"}</span></div>
    <div className="mt-auto flex items-center justify-between gap-2 border-t pt-3">
      <a href={r.source_url} target="_blank" rel="noopener noreferrer" className="text-xs font-medium text-muted-foreground underline underline-offset-4">मूल स्रोत</a>
      <Button asChild variant={r.kind === "marking" ? "leaf" : "outline"} size="sm"><a href={r.url} target="_blank" rel="noopener noreferrer">{r.kind === "video" ? "क्लास देखें" : r.kind === "marking" ? "हल खोलें" : "खोलें"}<ExternalLink className="h-3.5 w-3.5" /></a></Button>
    </div>
  </article>;
}

export function ResourceShelf({ subject, kind }: { subject?: string; kind?: string }) {
  const { scope, profile, resources } = useResources();
  const rows = filterResources(resources.data ?? [], scope, { subject, kind, session: profile?.session_label ?? "" }).slice(0, 4);
  if (!rows.length) return null;
  return <section className="mb-6 border-b pb-6" aria-label="स्रोत सामग्री">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="font-bold">{kind === "past_papers" ? "बोर्ड के मूल प्रश्नपत्र" : "पढ़ाई के स्रोत"}</h2><Button asChild size="sm" variant="ghost"><Link to="/resources" search={{ subject, kind }}>पूरी लाइब्रेरी <ExternalLink className="h-3.5 w-3.5" /></Link></Button></div>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{rows.map((r) => <ResourceEntry key={r.id} resource={r} />)}</div>
  </section>;
}

export function ResourceLibrary({ initialSubject = "", initialKind = "" }: { initialSubject?: string; initialKind?: string }) {
  const { profile, scope, subjects, resources } = useResources();
  const [subject, setSubject] = useState(initialSubject);
  const [kind, setKind] = useState(initialKind);
  const [session, setSession] = useState(profile?.session_label ?? "");
  const [search, setSearch] = useState("");
  const [medium, setMedium] = useState("");
  const sessions = [...new Set([profile?.session_label ?? "", ...(resources.data ?? []).map((r) => r.session_label ?? "")].filter(Boolean))].sort().reverse();
  const selectedSubject = scope.subjects.includes(subject) ? subject : "";
  const rows = filterResources(resources.data ?? [], scope, { subject: selectedSubject, kind, session, search, medium });
  const option = (value: string, onChange: (s: string) => void, label: string, options: [string, string][]) => <Select value={value || "all"} onValueChange={(v) => onChange(v === "all" ? "" : v)}><SelectTrigger aria-label={label} className="h-11 min-w-0 bg-card"><SelectValue placeholder={label} /></SelectTrigger><SelectContent><SelectItem value="all">{label}: सभी</SelectItem>{options.map(([v, text]) => <SelectItem key={v} value={v}>{text}</SelectItem>)}</SelectContent></Select>;
  return <div>
    <div className="mb-5 space-y-3 border-b pb-5">
      <div className="relative"><Search className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-muted-foreground" /><Input aria-label="सामग्री खोजें" placeholder="विषय, पेपर या प्रकाशक खोजें" className="h-11 bg-card pl-10" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {option(selectedSubject, setSubject, "विषय", (subjects.data ?? []).map((s) => [s.name_en, s.name_hi]))}
        {option(kind, setKind, "सामग्री", Object.entries(RESOURCE_KINDS))}
        {option(session, setSession, "सत्र", sessions.map((s) => [s, s]))}
        {option(medium, setMedium, "संस्करण", [["hindi", "हिंदी"], ["english", "English"], ["publisher", "प्रकाशक का संस्करण"]])}
      </div>
      <p className="text-xs text-muted-foreground">{scope.board} · कक्षा {scope.classLevel ?? "—"} · {rows.length} सामग्री</p>
    </div>
    {resources.isPending || subjects.isPending ? <Skeleton className="h-40 rounded-lg" /> : resources.error || subjects.error ? <ErrorBox error={resources.error ?? subjects.error} /> : rows.length === 0 ? <div><Empty title="इस चयन में सामग्री नहीं मिली" hint="दूसरा सत्र या सामग्री प्रकार चुनें; नए स्रोत प्रकाशित होने पर यहाँ दिखेंगे।" /><Button className="mt-3" variant="outline" onClick={() => { setSubject(""); setKind(""); setSession(""); setSearch(""); setMedium(""); }}>सभी सामग्री</Button></div> : <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{rows.map((r) => <ResourceEntry key={r.id} resource={r} />)}</div>}
  </div>;
}