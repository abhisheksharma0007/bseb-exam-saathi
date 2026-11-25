import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Globe2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

export function BoardManager() {
  const qc = useQueryClient();
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ code: "", name_hi: "", name_en: "", region: "" });
  const q = useQuery({ queryKey: ["adm-boards"], queryFn: async () => {
    const { data, error } = await supabase.from("education_boards").select("*").order("sort_order");
    if (error) throw error;
    return data;
  } });
  const invalidate = () => { qc.invalidateQueries({ queryKey: ["adm-boards"] }); qc.invalidateQueries({ queryKey: ["education-boards"] }); };
  async function save() {
    if (!/^[A-Z][A-Z0-9_]{1,19}$/.test(f.code) || !f.name_hi.trim() || !f.name_en.trim() || !f.region.trim()) return toast.error("बोर्ड कोड, नाम और क्षेत्र भरें");
    setBusy(true);
    const { error } = await supabase.from("education_boards").insert({ ...f, sort_order: q.data?.length ?? 0 });
    setBusy(false);
    if (error) return toast.error(error.message);
    setAdding(false); setF({ code: "", name_hi: "", name_en: "", region: "" }); invalidate(); toast.success("बोर्ड जुड़ गया");
  }
  return <details className="mb-5 border-y py-4">
    <summary className="cursor-pointer font-bold text-navy"><Globe2 className="mr-2 inline h-5 w-5 text-leaf" />शिक्षा बोर्ड प्रबंधन</summary>
    {q.isError && <p className="mt-3 text-sm text-destructive">बोर्ड नहीं मिले।</p>}
    <div className="mt-4 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">{q.data?.map((b) => <div key={b.code} className="flex items-center justify-between gap-2 border-b py-3"><div className="min-w-0"><p className="text-sm font-bold">{b.code}</p><p className="text-xs text-muted-foreground">{b.name_hi} · {b.region}</p></div><Switch aria-label={`${b.code} सक्रिय`} checked={b.is_active} onCheckedChange={async (is_active) => {
      const { error } = await supabase.from("education_boards").update({ is_active }).eq("code", b.code);
      if (error) return toast.error(error.message);
      invalidate();
    }} /></div>)}</div>
    <Button variant="outline" size="sm" className="mt-4" onClick={() => setAdding(!adding)}><Plus />नया बोर्ड</Button>
    {adding && <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); void save(); }}>
      <Input aria-label="Board code" placeholder="Board code (जैसे WBBSE)" value={f.code} onChange={(e) => setF({ ...f, code: e.target.value.toUpperCase() })} />
      <Input aria-label="बोर्ड का हिंदी नाम" placeholder="हिंदी नाम" value={f.name_hi} onChange={(e) => setF({ ...f, name_hi: e.target.value })} />
      <Input aria-label="Board English name" placeholder="English name" value={f.name_en} onChange={(e) => setF({ ...f, name_en: e.target.value })} />
      <Input aria-label="राज्य या क्षेत्र" placeholder="राज्य / क्षेत्र" value={f.region} onChange={(e) => setF({ ...f, region: e.target.value })} />
      <Button type="submit" disabled={busy}>{busy ? "सेव हो रहा है…" : "बोर्ड सेव करें"}</Button>
    </form>}
  </details>;
}