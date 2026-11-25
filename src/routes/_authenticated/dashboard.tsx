import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Bell, BookOpen, Bot, CalendarCheck, ClipboardList, FileText, Flame, ListChecks, PlayCircle, Star, Target, TrendingUp, Zap, ArrowUpRight, ArrowRight, Clock3 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { classLabel } from "@/lib/labels";
import { subjectsQuery, myProgressQuery } from "@/lib/queries";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ICONS3D, subjectIcon } from "@/lib/icons3d";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{"title": "डैशबोर्ड — Exam Saathi"}, {"name": "description", "content": "आपकी तैयारी का सारांश"}, {"property": "og:title", "content": "डैशबोर्ड — Exam Saathi"}, {"property": "og:description", "content": "आपकी तैयारी का सारांश"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: Dashboard,
});

const QUICK = [
  { to: "/study", l: "अध्ययन सामग्री", i: BookOpen, c: "quick-tile tile-blue", img: ICONS3D.study },
  { to: "/practice", l: "MCQ अभ्यास", i: ListChecks, c: "quick-tile tile-green", img: ICONS3D.mcq },
  { to: "/pyq", l: "PYQ", i: FileText, c: "quick-tile tile-orange", img: ICONS3D.pyq },
  { to: "/vvi", l: "VVI प्रश्न", i: Star, c: "quick-tile tile-rose", img: ICONS3D.vvi },
  { to: "/mock-tests", l: "मॉक टेस्ट", i: ClipboardList, c: "quick-tile tile-violet", img: ICONS3D.mock },
  { to: "/ai-teacher", l: "AI Teacher", i: Bot, c: "quick-tile tile-navy", img: ICONS3D.ai },
  { to: "/mock-tests", l: "मॉडल पेपर", i: FileText, c: "quick-tile tile-teal", img: ICONS3D.paper },
  { to: "/profile", l: "मेरी प्रगति", i: TrendingUp, c: "quick-tile tile-sky", img: ICONS3D.progress },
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
    enabled: !!user?.id,
    queryFn: async () => { if (!user) return []; return (await supabase.from("study_tasks").select("*").eq("user_id", user.id).eq("due_date", new Date().toISOString().slice(0, 10)).order("created_at")).data ?? []; },
  });
  const tests = useQuery({
    queryKey: ["dash-tests", profile?.board_code, profile?.class_level, profile?.stream],
    queryFn: async () => {
      if (!profile?.class_level) return [];
      let q = supabase.from("tests").select("id,title,duration_minutes,starts_at").eq("board_code", profile.board_code).eq("class_level", profile.class_level).eq("status", "published");
      if (profile.class_level === 12) q = q.or(`stream.is.null,stream.eq.${profile.stream}`);
      return (await q.order("created_at", { ascending: false }).limit(3)).data ?? [];
    },
    enabled: !!profile?.class_level,
  });
  const ann = useQuery({
    queryKey: ["dash-ann"],
    queryFn: async () => (await supabase.from("announcements").select("id,title,publish_at,is_official").order("publish_at", { ascending: false }).limit(3)).data ?? [],
  });

  const done = new Set((progress.data?.chapters ?? []).filter((c) => c.completed && subjectIds.includes(c.chapters?.subject_id ?? "")).map((c) => c.chapter_id));
  const totalCh = chapters.data?.length ?? 0;
  const pct = totalCh ? Math.round((done.size / totalCh) * 100) : 0;
  const answers = (progress.data?.answers ?? []).filter((a) => subjectIds.includes(a.subject_id ?? ""));
  const byChapter = new Map<string, { c: number; t: number }>();
  const bySubject = new Map<string, { c: number; t: number }>();
  for (const a of answers) {
    if (a.chapter_id) { const v = byChapter.get(a.chapter_id) ?? { c: 0, t: 0 }; v.t++; if (a.is_correct) v.c++; byChapter.set(a.chapter_id, v); }
    if (a.subject_id) { const v = bySubject.get(a.subject_id) ?? { c: 0, t: 0 }; v.t++; if (a.is_correct) v.c++; bySubject.set(a.subject_id, v); }
  }
  const weak = (chapters.data ?? []).filter((c) => { const v = byChapter.get(c.id); return v && v.t >= 3 && v.c / v.t < 0.6; }).slice(0, 3);
  const next = (chapters.data ?? []).find((c) => !done.has(c.id));
  const recent = (progress.data?.chapters ?? []).filter((c) => subjectIds.includes(c.chapters?.subject_id ?? "")).slice(0, 3);
  const todayCount = answers.filter((a) => a.created_at.slice(0, 10) === new Date().toISOString().slice(0, 10)).length;

  return (
    <div className="student-dashboard space-y-6">
      <section className="dashboard-hero flex flex-wrap items-center justify-between gap-4">
        <div><p className="text-sm text-muted-foreground">नमस्ते, {profile?.full_name || "छात्र"}</p><h1 className="mt-1 text-2xl font-bold text-navy md:text-3xl">आज की तैयारी शुरू करें</h1><p className="mt-1 text-sm text-muted-foreground">{profile?.board_code ?? "BSEB"} · {classLabel(profile?.class_level, profile?.stream)} · {profile?.medium === "english" ? "English" : "हिंदी"} माध्यम · {profile?.session_label ?? "—"}</p></div>
        <Button asChild variant="ghost" className="hidden sm:inline-flex"><Link to="/study-planner"><CalendarCheck /> मेरा स्टडी प्लान</Link></Button>
      </section>
      <Button asChild variant="outline" size="sm"><Link to="/profile">{profile?.board_code ?? "BSEB"} · बोर्ड / कक्षा बदलें <ArrowRight /></Link></Button>
      {!subjects.isPending && subjects.data?.length === 0 && <p className="border-l-4 border-saffron bg-saffron-soft px-4 py-3 text-sm text-saffron-foreground">{profile?.board_code} के इस चयन के लिए विषय और सत्यापित सामग्री अभी प्रकाशित नहीं हैं। AI Teacher से सामान्य पढ़ाई के सवाल पूछ सकते हैं।</p>}
      <section className="grid grid-cols-3 gap-2 sm:gap-4">
        <Stat tone="stat-blue" icon={<Target className="h-5 w-5" />} label="अध्याय पूरे" value={`${pct}%`} />
        <Stat tone="stat-rose" icon={<Flame className="h-5 w-5" />} label="स्टडी स्ट्रीक" value={`${profile?.current_streak ?? 0} दिन`} />
        <Stat tone="stat-green" icon={<Zap className="h-5 w-5" />} label="कुल XP" value={String(profile?.xp ?? 0)} />
      </section>
      <div className="dashboard-next grid gap-4 md:grid-cols-[1.4fr_1fr]">
        <section className="dashboard-continue px-5 py-5">
          <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2 text-sm font-semibold"><BookOpen className="h-4 w-4" /> पढ़ाई जारी रखें</div><span className="text-xs opacity-80">{done.size}/{totalCh} अध्याय</span></div>
          <h2 className="mt-3 font-bold">{next?.title_hi ?? "अपनी पढ़ाई शुरू करें"}</h2>
          <Progress value={pct} className="mt-3 h-1.5 bg-navy-foreground/20" />
          {next ? <Button asChild variant="hero" className="mt-4"><Link to="/chapters/$id" params={{ id: next.id }}>अध्याय खोलें <ArrowRight /></Link></Button> : <Button asChild variant="hero" className="mt-4"><Link to="/study">अध्ययन सामग्री <ArrowRight /></Link></Button>}
        </section>
        <section className="dashboard-challenge px-5 py-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-saffron-foreground"><Zap className="h-4 w-4" /> डेली चैलेंज</div>
          <div className="mt-2 flex items-center justify-between gap-3"><div><h2 className="font-bold">आज के 10 मिक्स प्रश्न</h2><p className="mt-1 text-xs text-muted-foreground">अभ्यास करें और XP कमाएँ।</p></div><Button asChild variant="saffron" size="icon" aria-label="डेली चैलेंज शुरू करें"><Link to="/practice" search={{ mode: "daily" }}><ArrowRight /></Link></Button></div>
        </section>
      </div>
      <section>
        <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">पढ़ाई के लिए सब कुछ</h2><span className="text-xs text-muted-foreground">आपकी कक्षा के अनुसार</span></div>
        <div className="dashboard-quick grid grid-cols-4 gap-x-2 gap-y-4 md:grid-cols-8">{QUICK.map((q) => <Link key={q.l} to={q.to} className="group flex min-h-20 min-w-0 flex-col items-center justify-center gap-2 p-1 text-center text-xs font-semibold"><span className={`quick-tile3d ${q.c.replace("quick-tile ", "")}`}><img src={q.img} alt="" width={160} height={160} loading="lazy" className="h-11 w-11 object-contain" /></span><span className="leading-tight">{q.l}</span></Link>)}</div>
      </section>
      <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
        <section className="dashboard-section">
          <div className="flex items-center justify-between"><h2 className="font-bold">विषय-वार सटीकता</h2><Link to="/mentor" aria-label="विषय-वार तैयारी देखें" className="text-primary"><ArrowUpRight className="h-5 w-5" /></Link></div>
          {subjects.isPending ? <Skeleton className="h-24" /> : <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">{subjects.data?.map((s) => { const v = bySubject.get(s.id); const p = v ? Math.round(v.c / v.t * 100) : 0; return <Link key={s.id} to="/subjects/$id" params={{ id: s.id }} className="rounded-md py-1"><div className="flex justify-between gap-2 text-sm"><span className="flex items-center gap-2 font-medium"><img src={subjectIcon(s.name_en, s.name_hi).src} alt="" width={28} height={28} loading="lazy" className="h-7 w-7 object-contain" />{s.name_hi}</span><span className="text-xs text-muted-foreground">{v ? `${p}% · ${v.t} प्रश्न` : "शुरू नहीं"}</span></div><Progress value={p} className="mt-2 h-1.5" /></Link>; })}</div>}
        </section>
        <section className="dashboard-section">
          <h2 className="flex items-center gap-2 font-bold"><Target className="h-4 w-4 text-leaf" /> आज का लक्ष्य</h2>
          <div className="flex items-center justify-between text-sm"><span className="text-muted-foreground">{profile?.daily_goal_minutes ?? 60} मिनट पढ़ाई</span><span className="font-semibold">{todayCount}/20 MCQ</span></div><Progress value={Math.min(100, todayCount / 20 * 100)} className="mt-2 h-1.5" />
          <div className="mt-4 space-y-2">{tasks.isPending ? <Skeleton className="h-10" /> : !tasks.data?.length ? <Link to="/study-planner" className="flex items-center justify-between text-sm text-primary">आज के टास्क जोड़ें <ArrowRight className="h-4 w-4" /></Link> : tasks.data.map((t) => <p key={t.id} className={`text-sm ${t.done ? "line-through opacity-60" : ""}`}>• {t.title}</p>)}</div>
        </section>
      </div>
      <Link to="/mentor" className="flex items-center gap-3 border-y bg-leaf-soft/50 px-4 py-4"><span className="quick-tile3d tile-green shrink-0"><img src={ICONS3D.ai} alt="" width={160} height={160} loading="lazy" className="h-10 w-10 object-contain" /></span><div className="flex-1"><h2 className="font-bold">मेरा Exam Mentor</h2><p className="text-sm text-muted-foreground">आपकी तैयारी और आज का व्यक्तिगत प्लान</p></div><ArrowRight className="h-5 w-5 text-leaf" /></Link>
      <div className="grid gap-6 md:grid-cols-3">
        <section className="dashboard-section"><h2 className="flex items-center gap-2 font-bold"><Clock3 className="h-4 w-4 text-muted-foreground" /> हाल में पढ़े अध्याय</h2><div className="space-y-2 text-sm">{recent.length === 0 ? <p className="text-muted-foreground">अभी तक कोई अध्याय नहीं पढ़ा।</p> : recent.map((r) => <Link key={r.chapter_id} to="/chapters/$id" params={{ id: r.chapter_id }} className="block text-primary">{(r.chapters as { title_hi: string } | null)?.title_hi}</Link>)}</div></section>
        <section className="dashboard-section"><h2 className="font-bold">कमज़ोर अध्याय</h2><div className="space-y-2 text-sm">{weak.length === 0 ? <p className="text-muted-foreground">कम से कम 3 प्रश्न हल करने पर यहाँ दिखेंगे।</p> : weak.map((w) => <Link key={w.id} to="/practice/$id" params={{ id: w.id }} className="block text-destructive">{w.title_hi} → अभ्यास</Link>)}</div></section>
        <section className="dashboard-section"><h2 className="font-bold">आगामी मॉक टेस्ट</h2><div className="divide-y">{!tests.data?.length ? <p className="text-sm text-muted-foreground">कोई टेस्ट नहीं।</p> : tests.data.map((t) => <Link key={t.id} to="/mock-tests/$id" params={{ id: t.id }} className="flex items-center justify-between gap-2 py-2 text-sm"><div><p className="font-medium">{t.title}</p><p className="text-xs text-muted-foreground">{t.duration_minutes} मिनट</p></div><ArrowUpRight className="h-4 w-4 shrink-0 text-primary" /></Link>)}</div></section>
      </div>
      <section className="dashboard-section"><h2 className="flex items-center gap-2 font-bold"><Bell className="h-4 w-4" /> ताज़ा सूचनाएँ</h2><div className="divide-y">{(ann.data ?? []).map((a) => <Link key={a.id} to="/notifications" className="flex items-center justify-between gap-4 py-2 text-sm"><span>{a.title}</span><span className="shrink-0 text-xs text-muted-foreground">{new Date(a.publish_at).toLocaleDateString("hi-IN")}</span></Link>)}</div></section>
    </div>
  );
}

function Stat({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string; tone: string }) {
  return <div className={`stat-tile ${tone} min-w-0 rounded-lg px-3 py-4 sm:px-5`}><div className="mb-2 flex items-center gap-2">{icon}<span className="text-xs">{label}</span></div><p className="text-2xl font-bold">{value}</p></div>;
}
