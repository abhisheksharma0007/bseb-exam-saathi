import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { subjectsQuery } from "@/lib/queries";
import { classLabel } from "@/lib/labels";
import { Empty, ErrorBox, PageHeader } from "./ui";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { subjectIcon } from "@/lib/icons3d";
import { ResourceShelf } from "./ResourceLibrary";

export function SubjectsGrid({ title = "अध्ययन सामग्री" }: { title?: string }) {
  const { profile } = useAuth();
  const q = useQuery(subjectsQuery(profile));
  return (
    <div>
      <PageHeader title={title} subtitle={`${profile?.board_code ?? "BSEB"} · ${classLabel(profile?.class_level, profile?.stream)} के विषय`} />
      <Button asChild variant="outline" size="sm" className="mb-4"><Link to="/profile">बोर्ड / कक्षा बदलें</Link></Button>
      {profile?.board_code === "CBSE" && <div className="mb-5 border-l-4 border-saffron bg-saffron-soft px-4 py-3 text-sm"><p>विषय आपके स्कूल और चुने हुए कॉम्बिनेशन पर निर्भर हैं; ये सभी अनिवार्य विषय नहीं हैं। अध्याय और नोट्स उपलब्ध होने पर ही दिखेंगे।</p><a className="mt-2 inline-flex font-semibold text-primary underline" href="https://cbseacademic.nic.in/curriculum_2027.html" target="_blank" rel="noreferrer">CBSE का आधिकारिक पाठ्यक्रम · 2026–27 ↗</a></div>}
      <ResourceShelf kind="video" />
      <Button asChild variant="outline" size="sm" className="mb-4"><Link to="/resources">सैंपल पेपर, हल और पाठ्यक्रम</Link></Button>
      {q.isPending ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div>
        : q.error ? <ErrorBox error={q.error} />
        : !q.data?.length ? <Empty title="इस चयन के लिए विषय अभी उपलब्ध नहीं हैं" hint="चुने हुए बोर्ड और कक्षा की सत्यापित सामग्री अभी प्रकाशित नहीं है।" />
        : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {q.data?.map((s) => (
              <Link key={s.id} to="/subjects/$id" params={{ id: s.id }} className="subject-row flex items-center gap-4 rounded-lg border bg-card p-5 transition-colors hover:border-primary">
                {(() => { const ic = subjectIcon(s.name_en, s.name_hi); return <span className={`quick-tile3d shrink-0 ${ic.tile}`}><img src={ic.src} alt="" width={160} height={160} loading="lazy" className="h-11 w-11 object-contain" /></span>; })()}
                <div className="flex-1"><p className="font-bold">{s.name_hi}</p><p className="text-xs text-muted-foreground">{s.name_en}</p></div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            ))}
          </div>
        )}
    </div>
  );
}
