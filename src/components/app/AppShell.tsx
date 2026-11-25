import { ICONS3D } from "@/lib/icons3d";
import { Link, useNavigate, useLocation } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useState } from "react";
import { toast } from "sonner";
import { Bell, BookOpen, Bot, CalendarCheck, ClipboardList, FileText, Home, LayoutDashboard, ListChecks, LogOut, PenLine, Shield, Star, Trophy, User, LifeBuoy, Crown, Compass, NotebookPen, RotateCcw, Zap, AudioLines, Search, Menu } from "lucide-react";
import { Logo } from "@/components/site/Logo";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StudentFields, prefsError, type StudentPrefs } from "@/components/auth/StudentFields";
import { Sheet, SheetTrigger, SheetContent, SheetTitle, SheetDescription, SheetClose } from "@/components/ui/sheet";
import { DISCLAIMER } from "@/lib/labels";

export const NAV = [
  { to: "/dashboard", label: "डैशबोर्ड", icon: LayoutDashboard },
  { to: "/mentor", label: "मेरा Exam Mentor", icon: Compass },
  { to: "/revision", label: "आज का रिवीजन", icon: RotateCcw },
  { to: "/practice/smart", label: "स्मार्ट अभ्यास", icon: Zap },
  { to: "/mistakes", label: "गलती नोटबुक", icon: NotebookPen },
  { to: "/search", label: "खोजें", icon: Search },
  { to: "/study", label: "अध्ययन सामग्री", icon: BookOpen },
  { to: "/resources", label: "स्रोत लाइब्रेरी", icon: FileText },
  { to: "/practice", label: "MCQ अभ्यास", icon: ListChecks },
  { to: "/pyq", label: "पिछले वर्ष के प्रश्न", icon: FileText },
  { to: "/vvi", label: "VVI प्रश्न", icon: Star },
  { to: "/mock-tests", label: "मॉक टेस्ट", icon: ClipboardList },
  { to: "/ai-teacher", label: "AI Teacher", icon: Bot },
  { to: "/voice-teacher", label: "Voice Teacher", icon: AudioLines },
  { to: "/answer-evaluation", label: "उत्तर लेखन लैब", icon: PenLine },
  { to: "/study-planner", label: "स्टडी प्लानर", icon: CalendarCheck },
  { to: "/leaderboard", label: "लीडरबोर्ड", icon: Trophy },
  { to: "/subscription", label: "प्लान", icon: Crown },
  { to: "/support", label: "सहायता", icon: LifeBuoy },
] as const;

const MOBILE = [
  { to: "/dashboard", label: "होम", icon: Home, img: ICONS3D.home },
  { to: "/study", label: "पढ़ाई", icon: BookOpen, img: ICONS3D.study },
  { to: "/mentor", label: "Mentor", icon: Compass, img: ICONS3D.mentor },
  { to: "/ai-teacher", label: "AI", icon: Bot, img: ICONS3D.ai },
  { to: "/profile", label: "प्रोफ़ाइल", icon: User, img: ICONS3D.profile },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const { profile, loading, isStaff } = useAuth();
  const nav = useNavigate();
  const location = useLocation();
  const teacherPage = location.pathname === "/ai-teacher";
  const signOut = async () => { await supabase.auth.signOut(); nav({ to: "/login" }); };

  const navLinks = NAV.map((n, index) => (
    <div key={n.to}>
      {[0, 6, 15].includes(index) && <p className="px-3 pb-2 pt-5 text-xs font-semibold text-muted-foreground">{index === 0 ? "मेरी तैयारी" : index === 6 ? "पढ़ाई और अभ्यास" : "मेरा अकाउंट"}</p>}
      <Link to={n.to} className="app-nav-link flex min-h-11 items-center gap-3 rounded-md px-3 py-2 text-sm" activeOptions={{ exact: true }}>
        <span className="nav-chip" data-c={index % 6}><n.icon className="h-[18px] w-[18px]" /></span>{n.label}
      </Link>
    </div>
  ));

  return (
    <div className="app-workspace min-h-screen bg-background pb-20 lg:pb-0">
      <header className="app-topbar sticky top-0 z-30 border-b bg-card">
        <div className="flex h-16 items-center justify-between gap-2 px-3 lg:pl-72 lg:pr-8">
          <div className="flex min-w-0 items-center gap-1 lg:hidden">
            <Sheet>
              <SheetTrigger asChild><Button size="icon" variant="ghost" aria-label="सभी पन्ने खोलें"><Menu className="h-5 w-5" /></Button></SheetTrigger>
              <SheetContent side="left" className="flex w-[85%] max-w-xs flex-col px-3 py-5">
                <SheetTitle className="px-3 text-left">Exam Saathi</SheetTitle>
                <SheetDescription className="px-3 text-left">{classLabelForShell(profile)}</SheetDescription>
                <nav className="flex-1 overflow-y-auto">{NAV.map((n, index) => <div key={n.to}>{[0, 6, 15].includes(index) && <p className="px-3 pb-2 pt-4 text-xs font-semibold text-muted-foreground">{index === 0 ? "मेरी तैयारी" : index === 6 ? "पढ़ाई और अभ्यास" : "मेरा अकाउंट"}</p>}<SheetClose asChild><Link to={n.to} activeOptions={{ exact: true }} className="app-nav-link flex min-h-11 items-center gap-3 rounded-md px-3 py-2 text-sm"><span className="nav-chip" data-c={index % 6}><n.icon className="h-4 w-4" /></span>{n.label}</Link></SheetClose></div>)}</nav>
                <Button variant="outline" onClick={signOut}><LogOut /> लॉगआउट</Button>
                {isStaff && <Button asChild variant="outline"><Link to="/admin"><Shield /> एडमिन पैनल</Link></Button>}
              </SheetContent>
            </Sheet>
            <Logo />
          </div>
          <div className="hidden lg:block"><p className="text-sm font-semibold">आपकी पढ़ाई, आपका साथी</p><p className="text-xs text-muted-foreground">{classLabelForShell(profile)}</p></div>
          <div className="flex shrink-0 items-center gap-0.5">
            {isStaff && <Button asChild size="icon" variant="ghost" aria-label="एडमिन" className="hidden sm:inline-flex"><Link to="/admin"><Shield /></Link></Button>}
            <Button asChild size="icon" variant="ghost" aria-label="खोजें"><Link to="/search"><Search /></Link></Button>
            <Button asChild size="icon" variant="ghost" aria-label="सूचनाएँ"><Link to="/notifications"><Bell /></Link></Button>
            <Button asChild size="icon" variant="ghost" aria-label="प्रोफ़ाइल" className="hidden lg:inline-flex"><Link to="/profile"><span className="grid h-8 w-8 place-items-center rounded-full bg-primary-soft text-sm font-bold text-primary">{profile?.full_name?.slice(0, 1) || "ब"}</span></Link></Button>
          </div>
        </div>
      </header>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r bg-sidebar text-sidebar-foreground lg:flex">
        <div className="flex h-20 items-center border-b px-6"><Logo /></div>
        <nav className="flex-1 overflow-y-auto px-3 pb-4">{navLinks}</nav>
        <div className="border-t p-3"><Button onClick={signOut} variant="ghost" className="w-full justify-start text-muted-foreground"><LogOut /> लॉगआउट</Button></div>
      </aside>
      <main className={`app-content mx-auto max-w-5xl px-4 py-5 lg:ml-64 lg:max-w-none lg:px-8 ${teacherPage ? "app-teacher-content" : ""}`}>
        {loading ? <Skeleton className="h-40 w-full rounded-lg" />
          : profile?.is_suspended ? <Suspended />
          : profile && !profile.onboarded ? <Onboarding />
          : children}
        {!teacherPage && <p className="mx-auto mt-10 max-w-2xl border-t pt-5 text-center text-xs leading-relaxed text-muted-foreground">{DISCLAIMER}</p>}
      </main>
      <nav aria-label="मुख्य नेविगेशन" className="app-bottom-nav fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-card lg:hidden">
        {MOBILE.map((n, index) => <Link key={n.to} to={n.to} className="flex flex-col items-center gap-1 py-2 text-xs font-medium text-muted-foreground" activeProps={{ className: "!text-primary" }}><span className="app-bottom-icon" data-c={index % 6}><img src={n.img} alt="" width={160} height={160} className="h-7 w-7 object-contain" /></span>{n.label}</Link>)}
      </nav>
    </div>
  );
}

function classLabelForShell(profile: { board_code?: string; class_level?: number | null; session_label?: string | null } | null) {
  return `${profile?.board_code ?? "BSEB"} · कक्षा ${profile?.class_level ?? "—"} · सत्र ${profile?.session_label ?? "—"}`;
}

function Suspended() {
  return <div className="rounded-2xl border border-destructive/30 bg-card p-6"><h2 className="text-xl font-bold text-destructive">अकाउंट निलंबित है</h2><p className="mt-2 text-sm">कृपया सहायता के लिए support@biharboardmaster.in पर संपर्क करें।</p></div>;
}

function Onboarding() {
  const { user, profile, refresh } = useAuth();
  const [name, setName] = useState(profile?.full_name ?? "");
  const [p, setP] = useState<StudentPrefs>({ board_code: profile?.board_code ?? "", class_level: "", stream: "", medium: "hindi", session_label: "2026-27" });
  const [busy, setBusy] = useState(false);
  return (
    <div className="mx-auto max-w-md rounded-3xl border bg-card p-6 shadow-card">
      <h1 className="text-2xl font-bold text-navy">अपनी जानकारी पूरी करें</h1>
      <p className="mt-1 text-sm text-muted-foreground">ताकि हम सिर्फ़ आपकी कक्षा की सामग्री दिखाएँ।</p>
      <div className="mt-5 space-y-4">
        <div><label className="text-sm font-medium" htmlFor="on">पूरा नाम</label><input id="on" className="mt-1 h-11 w-full rounded-md border bg-background px-3" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <StudentFields v={p} set={setP} />
        <Button size="lg" variant="saffron" className="w-full" disabled={busy} onClick={async () => {
          if (!user) return;
          const e = prefsError(p); if (e) return toast.error(e);
          if (name.trim().length < 2) return toast.error("नाम लिखें");
          setBusy(true);
          const { error } = await supabase.from("profiles").update({ board_code: p.board_code, full_name: name.trim(), class_level: Number(p.class_level), stream: p.class_level === "12" ? p.stream : null, medium: p.medium, session_label: p.session_label, onboarded: true }).eq("id", user.id);
          setBusy(false);
          if (error) return toast.error(error.message);
          await refresh();
        }}>शुरू करें</Button>
      </div>
    </div>
  );
}
