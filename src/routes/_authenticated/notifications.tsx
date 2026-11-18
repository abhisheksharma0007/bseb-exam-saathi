import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BadgeCheck, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Card, Empty, PageHeader } from "@/components/app/ui";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/notifications")({
  head: () => ({ meta: [{"title": "सूचनाएँ — Bihar Board Exam Saathi"}, {"name": "description", "content": "नई सामग्री, टेस्ट और घोषणाएँ"}, {"property": "og:title", "content": "सूचनाएँ — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "नई सामग्री, टेस्ट और घोषणाएँ"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: () => {
    const { user, profile } = useAuth();
    const qc = useQueryClient();
    const q = useQuery({
      queryKey: ["notifs", user?.id],
      queryFn: async () => {
        const [{ data: a }, { data: r }] = await Promise.all([
          supabase.from("announcements").select("*").order("publish_at", { ascending: false }).limit(50),
          supabase.from("announcement_reads").select("announcement_id").eq("user_id", user!.id),
        ]);
        const read = new Set((r ?? []).map((x) => x.announcement_id));
        return (a ?? []).filter((x) => (!x.target_class || x.target_class === profile?.class_level) && (!x.target_stream || x.target_stream === profile?.stream) && (!x.target_medium || x.target_medium === profile?.medium)).map((x) => ({ ...x, read: read.has(x.id) }));
      },
    });
    const markAll = async () => { const unread = (q.data ?? []).filter((x) => !x.read); if (unread.length) await supabase.from("announcement_reads").upsert(unread.map((x) => ({ user_id: user!.id, announcement_id: x.id }))); qc.invalidateQueries({ queryKey: ["notifs"] }); };
    return (
      <div className="space-y-3">
        <PageHeader title="सूचनाएँ" action={<Button size="sm" variant="outline" onClick={markAll}>सभी पढ़े हुए</Button>} />
        {q.isPending ? <Skeleton className="h-40" /> : q.data!.length === 0 ? <Empty title="कोई सूचना नहीं" /> : q.data!.map((a) => (
          <Card key={a.id} className={a.read ? "opacity-70" : "border-primary/40"}>
            <div className="flex items-center gap-2 text-xs">{!a.read && <span className="h-2 w-2 rounded-full bg-saffron" />}<span className="text-muted-foreground">{new Date(a.publish_at).toLocaleDateString("hi-IN")}</span>{a.is_official && <span className="flex items-center gap-1 font-semibold text-leaf"><BadgeCheck className="h-3 w-3" /> आधिकारिक स्रोत</span>}</div>
            <h2 className="mt-1 font-bold">{a.title}</h2>
            <p className="mt-1 whitespace-pre-wrap text-sm">{a.body}</p>
            {a.source_url && <a href={a.source_url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm text-primary">स्रोत देखें <ExternalLink className="h-3 w-3" /></a>}
          </Card>
        ))}
      </div>
    );
  },
});
