import { useQuery } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";

export function PlansGrid() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["plans"],
    queryFn: async () => {
      const { data, error } = await supabase.from("plans").select("*").eq("is_active", true).order("sort_order");
      if (error) throw error;
      return data;
    },
  });
  if (isLoading) return <div className="grid gap-4 md:grid-cols-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-72 rounded-2xl" />)}</div>;
  if (error) return <p className="text-destructive">प्लान लोड नहीं हुए। फिर से कोशिश करें।</p>;
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {data!.map((p) => {
        const feat = (p.features as string[]) ?? [];
        const premium = p.price_inr > 0;
        return (
          <div key={p.id} className={`rounded-2xl border p-6 shadow-card ${premium ? "bg-navy text-navy-foreground" : "bg-card"}`}>
            <h3 className="text-xl font-bold">{p.name}</h3>
            <p className="mt-2 font-display text-4xl font-extrabold">₹{p.price_inr}<span className="text-sm font-normal opacity-70">{p.validity_days ? ` / ${p.validity_days} दिन` : " हमेशा"}</span></p>
            <ul className="mt-4 space-y-2 text-sm">{feat.map((f) => <li key={f} className="flex gap-2"><Check className="h-4 w-4 shrink-0 text-leaf" />{f}</li>)}</ul>
          </div>
        );
      })}
    </div>
  );
}

