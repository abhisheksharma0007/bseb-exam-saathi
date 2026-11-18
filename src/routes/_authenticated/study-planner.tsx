import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Card, PageHeader } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";

export const Route = createFileRoute("/_authenticated/study-planner")({
  head: () => ({ meta: [{"title": "स्टडी प्लानर — Bihar Board Exam Saathi"}, {"name": "description", "content": "रोज़ के लक्ष्य, टास्क और पोमोडोरो"}, {"property": "og:title", "content": "स्टडी प्लानर — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "रोज़ के लक्ष्य, टास्क और पोमोडोरो"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: Planner,
});

const day = (o: number) => { const d = new Date(); d.setDate(d.getDate() + o); return d.toISOString().slice(0, 10); };

function Planner() {
  const { user, profile } = useAuth();
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(day(0));
  const tasks = useQuery({ queryKey: ["tasks", user?.id], queryFn: async () => (await supabase.from("study_tasks").select("*").eq("user_id", user!.id).gte("due_date", day(-7)).lte("due_date", day(7)).order("due_date")).data ?? [] });
  const refresh = () => { qc.invalidateQueries({ queryKey: ["tasks"] }); qc.invalidateQueries({ queryKey: ["tasks-today"] }); };
  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const { error } = await supabase.from("study_tasks").insert({ user_id: user!.id, title: title.trim().slice(0, 200), due_date: date });
    if (error) return toast.error(error.message);
    setTitle(""); refresh();
  }
  const week = Array.from({ length: 7 }, (_, i) => day(i));
  const all = tasks.data ?? [];
  const pending = all.filter((t) => !t.done && t.due_date < day(0));
  return (
    <div className="space-y-4">
      <PageHeader title="स्टडी प्लानर" subtitle={`रोज़ का लक्ष्य: ${profile?.daily_goal_minutes ?? 60} मिनट · स्ट्रीक: ${profile?.current_streak ?? 0} दिन 🔥`} />
      <div className="grid gap-4 md:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          <Card>
            <form onSubmit={add} className="flex flex-wrap gap-2">
              <Input placeholder="नया टास्क — जैसे 'अध्याय 2 के नोट्स पढ़ना'" value={title} onChange={(e) => setTitle(e.target.value)} className="h-11 flex-1" />
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="h-11 w-40" aria-label="तारीख" />
              <Button type="submit" className="h-11">जोड़ें</Button>
            </form>
          </Card>
          {pending.length > 0 && <Card className="border-destructive/30"><h2 className="font-bold text-destructive">बाकी टास्क ({pending.length})</h2>{pending.map((t) => <TaskRow key={t.id} t={t} onChange={refresh} />)}</Card>}
          {week.map((d) => { const list = all.filter((t) => t.due_date === d); return (
            <Card key={d}>
              <h2 className="font-bold">{d === day(0) ? "आज" : new Date(d).toLocaleDateString("hi-IN", { weekday: "long", day: "numeric", month: "short" })} <span className="text-xs font-normal text-muted-foreground">{list.filter((t) => t.done).length}/{list.length} पूरे</span></h2>
              {list.length === 0 ? <p className="mt-1 text-sm text-muted-foreground">कोई टास्क नहीं</p> : list.map((t) => <TaskRow key={t.id} t={t} onChange={refresh} />)}
            </Card>); })}
        </div>
        <Pomodoro />
      </div>
    </div>
  );
}

function TaskRow({ t, onChange }: { t: { id: string; title: string; done: boolean }; onChange: () => void }) {
  return (
    <div className="mt-2 flex items-center gap-3">
      <Checkbox checked={t.done} onCheckedChange={async (v) => { await supabase.from("study_tasks").update({ done: !!v }).eq("id", t.id); onChange(); }} aria-label="पूरा" />
      <span className={`flex-1 text-sm ${t.done ? "line-through opacity-60" : ""}`}>{t.title}</span>
      <button aria-label="हटाएँ" onClick={async () => { await supabase.from("study_tasks").delete().eq("id", t.id); onChange(); }}><Trash2 className="h-4 w-4 text-muted-foreground" /></button>
    </div>
  );
}

function Pomodoro() {
  const [mode, setMode] = useState<"focus" | "break">("focus");
  const total = mode === "focus" ? 25 * 60 : 5 * 60;
  const [left, setLeft] = useState(total);
  const [run, setRun] = useState(false);
  useEffect(() => { if (!run) return; const t = setInterval(() => setLeft((l) => l - 1), 1000); return () => clearInterval(t); }, [run]);
  useEffect(() => { if (left <= 0) { setRun(false); toast.success(mode === "focus" ? "बढ़िया! 5 मिनट का ब्रेक लें" : "ब्रेक खत्म, फिर से पढ़ाई!"); const m = mode === "focus" ? "break" : "focus"; setMode(m); setLeft(m === "focus" ? 1500 : 300); } }, [left, mode]);
  return (
    <Card className="h-fit bg-navy text-center text-navy-foreground">
      <p className="text-sm opacity-80">{mode === "focus" ? "फ़ोकस समय" : "ब्रेक"}</p>
      <p className="font-mono text-5xl font-bold">{String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}</p>
      <div className="mt-4 flex justify-center gap-2">
        <Button variant="saffron" onClick={() => setRun(!run)}>{run ? <Pause /> : <Play />}{run ? "रोकें" : "शुरू"}</Button>
        <Button variant="heroOutline" onClick={() => { setRun(false); setLeft(total); }} aria-label="रीसेट"><RotateCcw /></Button>
      </div>
    </Card>
  );
}
