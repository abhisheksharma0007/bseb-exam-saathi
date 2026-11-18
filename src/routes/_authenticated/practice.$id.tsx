import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Q_COLS, type QuestionRow } from "@/lib/queries";
import { McqCard } from "@/components/app/McqCard";
import { Empty, PageHeader } from "@/components/app/ui";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/practice/$id")({
  head: () => ({ meta: [{"title": "अध्याय अभ्यास — Bihar Board Exam Saathi"}, {"name": "description", "content": "अध्याय-वार MCQ अभ्यास"}, {"property": "og:title", "content": "अध्याय अभ्यास — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "अध्याय-वार MCQ अभ्यास"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: () => {
    const { id } = Route.useParams();
    const ch = useQuery({ queryKey: ["chapter", id], queryFn: async () => (await supabase.from("chapters").select("title_hi").eq("id", id).single()).data });
    const qs = useQuery({ queryKey: ["chapter-mcq", id], queryFn: async () => ((await supabase.from("questions").select(Q_COLS).eq("chapter_id", id).eq("qtype", "mcq")).data ?? []) as QuestionRow[] });
    return (
      <div>
        <PageHeader title={`अभ्यास: ${ch.data?.title_hi ?? ""}`} />
        {qs.isPending ? <Skeleton className="h-40" /> : qs.data!.length === 0 ? <Empty title="कोई MCQ नहीं" /> : <div className="space-y-3">{qs.data!.map((q, i) => <McqCard key={q.id} q={q} index={i} />)}</div>}
      </div>
    );
  },
});
