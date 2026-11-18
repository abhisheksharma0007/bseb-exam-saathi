import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Flame, Trophy } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Card, Empty, PageHeader } from "@/components/app/ui";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/leaderboard")({
  head: () => ({ meta: [{"title": "लीडरबोर्ड — Bihar Board Exam Saathi"}, {"name": "description", "content": "कक्षा-वार XP लीडरबोर्ड"}, {"property": "og:title", "content": "लीडरबोर्ड — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "कक्षा-वार XP लीडरबोर्ड"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: () => {
    const { profile } = useAuth();
    const [cls, setCls] = useState<number | null>(profile?.class_level ?? null);
    const q = useQuery({ queryKey: ["lb", cls], queryFn: async () => (await supabase.rpc("leaderboard", { _class: cls as number })).data ?? [] });
    const badges = [[100, "🥉 शुरुआती"], [500, "🥈 मेहनती"], [2000, "🥇 टॉपर"]] as const;
    return (
      <div className="space-y-4">
        <PageHeader title="लीडरबोर्ड" subtitle="XP सर्वर पर सही उत्तरों से गिने जाते हैं। प्रोफ़ाइल से आप अपना नाम छुपा सकते हैं।" />
        <div className="flex gap-2">{[[profile?.class_level ?? 10, "मेरी कक्षा"], [null, "सभी"]].map(([v, l]) => <button key={String(l)} onClick={() => setCls(v as number | null)} className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${cls === v ? "bg-primary text-primary-foreground" : "bg-card"}`}>{l}</button>)}</div>
        <Card className="flex flex-wrap gap-3 text-sm"><span>मेरे XP: <strong>{profile?.xp}</strong></span><span>बैज: {badges.filter(([x]) => (profile?.xp ?? 0) >= x).map(([, b]) => b).join(" ") || "अभी नहीं — अभ्यास करें!"}</span></Card>
        {q.isPending ? <Skeleton className="h-60" /> : q.data!.length === 0 ? <Empty title="अभी कोई नहीं" /> : (
          <Card className="divide-y p-0">
            {q.data!.map((r) => (
              <div key={r.rank} className="flex items-center gap-3 px-4 py-3">
                <span className={`grid h-8 w-8 place-items-center rounded-full text-sm font-bold ${r.rank <= 3 ? "bg-saffron text-saffron-foreground" : "bg-muted"}`}>{r.rank <= 3 ? <Trophy className="h-4 w-4" /> : r.rank}</span>
                <span className="flex-1 font-semibold">{r.display_name}</span>
                <span className="flex items-center gap-1 text-xs text-muted-foreground"><Flame className="h-3 w-3 text-saffron" />{r.streak}</span>
                <span className="font-bold text-primary">{r.xp} XP</span>
              </div>
            ))}
          </Card>
        )}
      </div>
    );
  },
});
