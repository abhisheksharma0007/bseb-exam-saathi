import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Bell, BookOpen, Bot, CalendarCheck, ClipboardList, FileText, Flame, ListChecks, PlayCircle, Star, Target, TrendingUp, Zap } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { classLabel } from "@/lib/labels";
import { subjectsQuery, myProgressQuery } from "@/lib/queries";
import { Card } from "@/components/app/ui";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "डैशबोर्ड — Bihar Board Exam Saathi" }, { name: "description", content: "आपकी तैयारी का सारांश" }] }),
  component: Dashboard,
});

const QUICK = [
  { to: "/study", l: "अध्ययन सामग्री", i: BookOpen, c: "bg-primary-soft text-primary" },
  { to: "/practice", l: "MCQ अभ्यास", i: ListChecks, c: "bg-leaf-soft text-leaf" },
  { to: "/pyq", l: "PYQ", i: FileText, c: "bg-saffron-soft text-saffron-foreground" },
  { to: "/vvi", l: "VVI प्रश्न", i: Star, c: "bg-saffron-soft text-saffron-foreground" },
  { to: "/mock-tests", l: "मॉक टेस्ट", i: ClipboardList, c: "bg-primary-soft text-primary" },
  { to: "/ai-teacher", l: "AI Teacher", i: Bot, c: "bg-navy text-navy-foreground" },
  { to: "/mock-tests", l: "मॉडल पेपर", i: FileText, c: "bg-leaf-soft text-leaf" },
  { to: "/profile", l: "मेरी प्रगति", i: TrendingUp, c: "bg-primary-soft text-primary" },
] as const;

function Dashboard() {
  const { profile, user } = useAuth();
  const subjects = useQuery(subjectsQuery(profile));
  const progress = useQuery(myProgressQuery(user?.id));
  const subjectIds = subjects.data?.map((s) => s.id) ?? [];
  const chapters = useQuery({
    queryKey: ["dash-chapters", subjectIds.join()],
    enabled: subjectIds.length > 0,
    queryFn: async () => (await supabase.from("chapters").select("id,title_hi,subject_id,sort_order").in("subject_id", subjectIds).eq("status", "published").order("sort_order")).data ?? [],
  });
  const tasks = useQuery({
    queryKey: ["tasks-today", user?.id],
    queryFn: async () => (await supabase.from("study_tasks").select("*").eq("user_id", user!.id).eq("due_date", new Date().toISOString().slice(0, 10)).order("created_at")).data ?? [],
  });
  const tests = useQuery({
    queryKey: ["dash-tests", profile?.class_level],
    queryFn: async () => (await supabase.from("tests").select("id,title,duration_minutes,starts_at").eq("class_level", profile!.class_level!).eq("status", "published").order("created_at", { ascending: false }).limit(3)).data ?? [],
    enabled: !!profile?.class_level,
  });
  const ann = useQuery({
    queryKey: ["dash-ann"],
    queryFn: async () => (await supabase.from("announcements").select("id,title,publish_at,is_official").order("publish_at", { ascending: false }).limit(3)).data ?? [],
  });

  const done = new Set((progress.data?.chapters ?? []).filter((c) => c.completed).map((c) => c.chapter_id));
  const totalCh = chapters.data?.length ?? 0;
  const pct = totalCh ? Math.round((done.size / totalCh) * 100) : 0;
  const answers = progress.data?.answers ?? [];
  const byChapter = new Map<string, { c: number; t: number }>();
  const bySubject = new Map<string, { c: number; t: number }>();
  for (const a of answers) {
    if (a.chapter_id) { const v = byChapter.get(a.chapter_id) ?? { c: 0, t: 0 }; v.t++; if (a.is_correct) v.c++; byChapter.set(a.chapter_id, v); }
    if (a.subject_id) { const v = bySubject.get(a.subject_id) ?? { c: 0, t: 0 }; v.t++; if (a.is_correct) v.c++; bySubject.set(a.subject_id, v); }
  }
  const weak = (chapters.data ?? []).filter((c) => { const v = byChapter.get(c.id); return v && v.t >= 3 && v.c / v.t < 0.6; }).slice(0, 3);
  const next = (chapters.data ?? []).find((c) => !done.has(c.id));
  const recent = (progress.data?.chapters ?? []).slice(0, 3);
  const todayCount = answers.filter((a) => a.created_at.slice(0, 10) === new Date().toISOString().slice(0, 10)).length;

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-3xl bg-hero p-5 text-navy-foreground shadow-lift md:p-7">
        <p className="text-sm opacity-80">नमस्ते 👋</p>
        <h1 className="text-2xl font-bold md:text-3xl">{profile?.full_name || "छात्र"}</h1>
        <p className="mt-1 text-sm opacity-80">{classLabel(profile?.class_level, profile?.stream)} · सत्र {profile?.session_label ?? "—"} · {profile?.medium === "english" ? "English" : "हिंदी"} माध्यम</p>
        <div className="mt-5 grid grid-cols-3 gap-3">
          <Stat icon={<Target className="h-4 w-4" />} label="तैयारी" value={`${pct}%`} />
          <Stat icon={<Flame className="h-4 w-4 text-saffron" />} label="स्ट्रीक" value={`${profile?.current_streak ?? 0} दिन`} />
          <Stat icon={<Zap className="h-4 w-4 text-saffron" />} label="XP" value={String(profile?.xp ?? 0)} />
        </div>
        <div className="mt-4"><Progress value={pct} className="h-2 bg-navy-foreground/20" /></div>
        {next && <Button asChild variant="saffron" className="mt-5"><Link to="/chapters/$id" params={{ id: next.id }}><PlayCircle /> पढ़ाई जारी रखें</Link></Button>}
      </section>

      <section className="grid grid-cols-4 gap-2 md:grid-cols-8">
        {QUICK.map((q) => (
          <Link key={q.l} to={q.to} className="flex flex-col items-center gap-1.5 rounded-2xl border bg-card p-2.5 text-center text-[11px] font-semibold shadow-card hover:shadow-lift">
            <span className={`grid h-10 w-10 place-items-center rounded-xl ${q.c}`}><q.i className="h-5 w-5" /></span>{q.l}
          </Link>
        ))}
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="flex items-center gap-2 font-bold"><Target className="h-4 w-4 text-primary" /> आज का लक्ष्य</h2>
          <p className="mt-1 text-sm text-muted-foreground">रोज़ {profile?.daily_goal_minutes ?? 60} मिनट · आज {todayCount}/20 MCQ</p>
          <Progress value={Math.min(100, (todayCount / 20) * 100)} className="mt-3 h-2" />
          <div className="mt-4 space-y-2">
            {tasks.isPending ? <Skeleton className="h-10" /> : tasks.data!.length === 0 ? <p className="text-sm text-muted-foreground">आज कोई टास्क नहीं। <Link to="/study-planner" className="text-primary">टास्क जोड़ें</Link></p>
              : tasks.data!.map((t) => <p key={t.id} className={`text-sm ${t.done ? "line-through opacity-60" : ""}`}>• {t.title}</p>)}
          </div>
        </Card>
        <Card className="bg-saffron-soft">
          <h2 className="flex items-center gap-2 font-bold"><Zap className="h-4 w-4 text-saffron" /> डेली चैलेंज</h2>
          <p className="mt-1 text-sm">आज के 10 मिक्स प्रश्न हल करें और XP कमाएँ।</p>
          <Button asChild variant="saffron" className="mt-4"><Link to="/practice" search={{ mode: "daily" }}>चैलेंज शुरू करें</Link></Button>
        </Card>
      </div>

      <Card>
        <h2 className="font-bold">विषय-वार प्रगति (सटीकता)</h2>
        {subjects.isPending ? <Skeleton className="mt-3 h-24" /> : (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {subjects.data?.map((s) => { const v = bySubject.get(s.id); const p = v ? Math.round((v.c / v.t) * 100) : 0; return (
              <Link key={s.id} to="/subjects/$id" params={{ id: s.id }} className="block">
                <div className="flex justify-between text-sm"><span>{s.name_hi}</span><span className="text-muted-foreground">{v ? `${p}% · ${v.t} प्रश्न` : "शुरू नहीं"}</span></div>
                <Progress value={p} className="mt-1 h-1.5" />
              </Link>); })}
          </div>
        )}
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <h2 className="font-bold">हाल में पढ़े अध्याय</h2>
          <div className="mt-2 space-y-1.5 text-sm">{recent.length === 0 ? <p className="text-muted-foreground">अभी तक कुछ नहीं।</p> : recent.map((r) => <Link key={r.chapter_id} to="/chapters/$id" params={{ id: r.chapter_id }} className="block text-primary">{(r.chapters as { title_hi: string } | null)?.title_hi}</Link>)}</div>
          {next && <p className="mt-3 text-xs text-muted-foreground">सुझाया अगला: <Link to="/chapters/$id" params={{ id: next.id }} className="font-semibold text-primary">{next.title_hi}</Link></p>}
        </Card>
        <Card>
          <h2 className="font-bold">कमज़ोर अध्याय</h2>
          <div className="mt-2 space-y-1.5 text-sm">{weak.length === 0 ? <p className="text-muted-foreground">कम से कम 3 प्रश्न हल करने पर यहाँ दिखेंगे।</p> : weak.map((w) => <Link key={w.id} to="/practice/$id" params={{ id: w.id }} className="block text-destructive">{w.title_hi} → अभ्यास</Link>)}</div>
        </Card>
        <Card>
          <h2 className="font-bold">आगामी मॉक टेस्ट</h2>
          <div className="mt-2 space-y-1.5 text-sm">{(tests.data ?? []).length === 0 ? <p className="text-muted-foreground">कोई टेस्ट नहीं।</p> : tests.data!.map((t) => <Link key={t.id} to="/mock-tests/$id" params={{ id: t.id }} className="block text-primary">{t.title} · {t.duration_minutes} मिनट</Link>)}</div>
        </Card>
      </div>

      <Card>
        <h2 className="flex items-center gap-2 font-bold"><Bell className="h-4 w-4" /> ताज़ा सूचनाएँ</h2>
        <div className="mt-2 space-y-1.5 text-sm">{(ann.data ?? []).map((a) => <Link key={a.id} to="/notifications" className="block">{a.title} <span className="text-xs text-muted-foreground">· {new Date(a.publish_at).toLocaleDateString("hi-IN")}</span></Link>)}</div>
      </Card>
      <Link to="/study-planner" className="flex items-center gap-2 text-sm font-semibold text-primary"><CalendarCheck className="h-4 w-4" /> स्टडी प्लानर खोलें</Link>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return <div className="rounded-2xl bg-navy-foreground/10 p-3"><p className="flex items-center gap-1 text-[11px] opacity-80">{icon}{label}</p><p className="font-display text-xl font-bold">{value}</p></div>;
}
