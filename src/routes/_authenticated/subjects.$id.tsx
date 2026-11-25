import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { chaptersQuery, subjectsQuery } from "@/lib/queries";
import { Empty, ErrorBox } from "@/components/app/ui";
import { subjectIcon } from "@/lib/icons3d";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ResourceShelf } from "@/components/app/ResourceLibrary";

export const Route = createFileRoute("/_authenticated/subjects/$id")({
  head: () => ({ meta: [{"title": "विषय के अध्याय — Bihar Board Exam Saathi"}, {"name": "description", "content": "अध्याय-वार पढ़ाई"}, {"property": "og:title", "content": "विषय के अध्याय — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "अध्याय-वार पढ़ाई"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: Subject,
});

function Subject() {
  const { id } = Route.useParams();
  const { user, profile } = useAuth();
  const subjects = useQuery(subjectsQuery(profile));
  const subject = subjects.data?.find((s) => s.id === id);
  const chapters = useQuery({ ...chaptersQuery(id), enabled: !!subject });
  const done = useQuery({ queryKey: ["done", user?.id], enabled: !!user, queryFn: async () => {
    if (!user) return new Set<string>();
    const { data, error } = await supabase.from("chapter_progress").select("chapter_id").eq("user_id", user.id).eq("completed", true);
    if (error) throw error;
    return new Set((data ?? []).map((r) => r.chapter_id));
  } });
  if (subjects.isPending) return <Skeleton className="h-40 rounded-lg" />;
  if (subjects.error) return <ErrorBox error={subjects.error} />;
  if (!subject) return <Empty title="यह विषय आपके बोर्ड / कक्षा के चयन में नहीं है" />;
  return (
    <div>
      {(() => { const ic = subjectIcon(subject.name_en, subject.name_hi); return <div className={`subject-hero ${ic.tile}`}><img src={ic.src} alt="" width={160} height={160} className="h-20 w-20 object-contain" /><div className="min-w-0 flex-1"><p className="text-xs font-semibold uppercase tracking-wide opacity-70">विषय</p><h1 className="text-2xl font-bold">{subject.name_hi}</h1><p className="text-sm opacity-75">{subject.board_code} · {subject.name_en} · {chapters.data?.length ?? 0} अध्याय</p></div><Button asChild size="sm"><Link to="/practice" search={{ subject: id }}>अभ्यास करें</Link></Button></div>; })()}
      <ResourceShelf subject={subject.name_en} />
      {chapters.isPending ? <Skeleton className="h-40 rounded-2xl" /> : chapters.error ? <ErrorBox error={chapters.error} />
        : !chapters.data?.length ? <Empty title="अभी अध्याय नहीं जोड़े गए" hint="ऊपर दिए स्रोतों से पढ़ाई शुरू कर सकते हैं; अध्याय-वार नोट्स अलग से प्रकाशित होंगे।" />
        : (
          <ol className="space-y-2">
            {chapters.data?.map((c, i) => (
              <li key={c.id}>
                <Link to="/chapters/$id" params={{ id: c.id }} className="flex items-center gap-3 rounded-2xl border bg-card p-4 shadow-card hover:shadow-lift">
                  <span className="chapter-num" data-c={i % 6}>{i + 1}</span>
                  <div className="flex-1">
                    <p className="font-semibold">{c.title_hi}</p>
                    <p className="flex items-center gap-2 text-xs text-muted-foreground"><Clock className="h-3 w-3" />{c.estimated_minutes} मिनट {c.is_demo && <span className="rounded bg-muted px-1.5">डेमो</span>}</p>
                  </div>
                  {done.data?.has(c.id) && <CheckCircle2 className="h-5 w-5 text-leaf" />}
                </Link>
              </li>
            ))}
          </ol>
        )}
    </div>
  );
}
