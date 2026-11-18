import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { subjectsQuery } from "@/lib/queries";
import { classLabel } from "@/lib/labels";
import { Empty, ErrorBox, PageHeader } from "./ui";
import { Skeleton } from "@/components/ui/skeleton";

export function SubjectsGrid({ title = "अध्ययन सामग्री" }: { title?: string }) {
  const { profile } = useAuth();
  const q = useQuery(subjectsQuery(profile));
  return (
    <div>
      <PageHeader title={title} subtitle={`${classLabel(profile?.class_level, profile?.stream)} के विषय`} />
      {q.isPending ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div>
        : q.error ? <ErrorBox error={q.error} />
        : !q.data?.length ? <Empty title="कोई विषय नहीं" />
        : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {q.data?.map((s, i) => (
              <Link key={s.id} to="/subjects/$id" params={{ id: s.id }} className="subject-row flex items-center gap-4 rounded-lg border bg-card p-5 transition-colors hover:border-primary">
                <span className={`grid h-12 w-12 place-items-center rounded-xl font-display text-lg font-bold ${["quick-tile tile-blue", "quick-tile tile-orange", "quick-tile tile-green", "quick-tile tile-violet", "quick-tile tile-rose", "quick-tile tile-teal"][i % 6]}`}>{s.name_hi.slice(0, 1)}</span>
                <div className="flex-1"><p className="font-bold">{s.name_hi}</p><p className="text-xs text-muted-foreground">{s.name_en}</p></div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            ))}
          </div>
        )}
    </div>
  );
}
