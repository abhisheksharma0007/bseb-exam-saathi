import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { chaptersQuery } from "@/lib/queries";
import { Empty, ErrorBox, PageHeader } from "@/components/app/ui";
import { subjectIcon } from "@/lib/icons3d";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/subjects/$id")({
  head: () => ({ meta: [{"title": "विषय के अध्याय — Bihar Board Exam Saathi"}, {"name": "description", "content": "अध्याय-वार पढ़ाई"}, {"property": "og:title", "content": "विषय के अध्याय — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "अध्याय-वार पढ़ाई"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: Subject,
});

function Subject() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const subject = useQuery({ queryKey: ["subject", id], queryFn: async () => (await supabase.from("subjects").select("*").eq("id", id).single()).data });
  const chapters = useQuery(chaptersQuery(id));
  const done = useQuery({ queryKey: ["done", user?.id], queryFn: async () => new Set(((await supabase.from("chapter_progress").select("chapter_id").eq("user_id", user!.id).eq("completed", true)).data ?? []).map((r) => r.chapter_id)) });
  return (
    <div>
      {subject.data && (() => { const ic = subjectIcon(subject.data.name_en, subject.data.name_hi); return <div className={`subject-hero ${ic.tile}`}><img src={ic.src} alt="" width={160} height={160} className="h-20 w-20 object-contain" /><div className="min-w-0 flex-1"><p className="text-xs font-semibold uppercase tracking-wide opacity-70">विषय</p><h1 className="text-2xl font-bold">{subject.data.name_hi}</h1><p className="text-sm opacity-75">{subject.data.board_code} · {subject.data.name_en} · {chapters.data?.length ?? 0} अध्याय</p></div><Button asChild size="sm"><Link to="/practice" search={{ subject: id }}>अभ्यास करें</Link></Button></div>; })()}
      {!subject.data && <PageHeader title="…" />}
      {chapters.isPending ? <Skeleton className="h-40 rounded-2xl" /> : chapters.error ? <ErrorBox error={chapters.error} />
        : chapters.data!.length === 0 ? <Empty title="अभी अध्याय नहीं जोड़े गए" hint="इस बोर्ड के सत्यापित पाठ्यक्रम के अध्याय अभी प्रकाशित नहीं हैं।" />
        : (
          <ol className="space-y-2">
            {chapters.data!.map((c, i) => (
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
