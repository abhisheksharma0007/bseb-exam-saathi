import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { PlansGrid } from "@/components/site/PlansGrid";
import { Card, PageHeader } from "@/components/app/ui";

export const Route = createFileRoute("/_authenticated/subscription")({
  head: () => ({ meta: [{"title": "मेरा प्लान — Bihar Board Exam Saathi"}, {"name": "description", "content": "फ्री और प्रीमियम प्लान"}, {"property": "og:title", "content": "मेरा प्लान — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "फ्री और प्रीमियम प्लान"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: () => {
    const { user } = useAuth();
    const sub = useQuery({ queryKey: ["mysub", user?.id], queryFn: async () => (await supabase.from("subscriptions").select("*, plans(name)").eq("user_id", user!.id).eq("status", "active").order("created_at", { ascending: false }).limit(1).maybeSingle()).data });
    return (
      <div className="space-y-4">
        <PageHeader title="मेरा प्लान" />
        <Card>{sub.data ? <p>वर्तमान प्लान: <strong>{(sub.data.plans as { name: string } | null)?.name}</strong>{sub.data.ends_at && ` · ${new Date(sub.data.ends_at).toLocaleDateString("hi-IN")} तक`}</p> : <p>वर्तमान प्लान: <strong>फ्री</strong></p>}
          <p className="mt-1 text-sm text-muted-foreground">ऑनलाइन भुगतान जल्द शुरू होगा। भुगतान तभी सफल माना जाएगा जब हमारा सर्वर उसकी पुष्टि कर ले।</p></Card>
        <PlansGrid />
      </div>
    );
  },
});
