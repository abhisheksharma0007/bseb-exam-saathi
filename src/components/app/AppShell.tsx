import { Link, useNavigate } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useState } from "react";
import { toast } from "sonner";
import { Bell, BookOpen, Bot, CalendarCheck, ClipboardList, FileText, Home, LayoutDashboard, ListChecks, LogOut, PenLine, Shield, Star, Trophy, User, LifeBuoy, Crown, Compass, NotebookPen, RotateCcw, Zap, AudioLines, Search } from "lucide-react";
import { Logo } from "@/components/site/Logo";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StudentFields, prefsError, type StudentPrefs } from "@/components/auth/StudentFields";
import { DISCLAIMER } from "@/lib/labels";

export const NAV = [
  { to: "/dashboard", label: "डैशबोर्ड", icon: LayoutDashboard },
  { to: "/mentor", label: "मेरा Exam Mentor", icon: Compass },
  { to: "/revision", label: "आज का रिवीजन", icon: RotateCcw },
  { to: "/practice/smart", label: "स्मार्ट अभ्यास", icon: Zap },
  { to: "/mistakes", label: "गलती नोटबुक", icon: NotebookPen },
  { to: "/search", label: "खोजें", icon: Search },
  { to: "/study", label: "अध्ययन सामग्री", icon: BookOpen },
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
  { to: "/dashboard", label: "होम", icon: Home },
  { to: "/study", label: "पढ़ाई", icon: BookOpen },
  { to: "/mentor", label: "Mentor", icon: Compass },
  { to: "/ai-teacher", label: "AI", icon: Bot },
  { to: "/profile", label: "प्रोफ़ाइल", icon: User },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const { profile, loading, isStaff } = useAuth();
  const nav = useNavigate();
  const signOut = async () => { await supabase.auth.signOut(); nav({ to: "/login" }); };

  return (
    <div className="min-h-screen bg-background pb-20 lg:pb-0">
      <header className="sticky top-0 z-30 border-b bg-card/95 backdrop-blur">
        <div className="flex h-14 items-center justify-between px-4 lg:pl-72">
          <div className="lg:hidden"><Logo /></div>
          <div className="hidden text-sm text-muted-foreground lg:block">पढ़ो स्मार्ट. प्रैक्टिस डेली. बोर्ड में स्कोर करो.</div>
          <div className="flex items-center gap-1">
            {isStaff && <Button asChild size="sm" variant="ghost"><Link to="/admin"><Shield /> <span className="hidden sm:inline">एडमिन</span></Link></Button>}
            <Button asChild size="icon" variant="ghost" aria-label="खोजें"><Link to="/search"><Search /></Link></Button>
            <Button asChild size="icon" variant="ghost" aria-label="सूचनाएँ"><Link to="/notifications"><Bell /></Link></Button>
            <Button asChild size="icon" variant="ghost" aria-label="प्रोफ़ाइल" className="hidden lg:inline-flex"><Link to="/profile"><User /></Link></Button>
          </div>
        </div>
      </header>

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-sidebar text-sidebar-foreground lg:flex">
        <div className="flex h-14 items-center px-5"><Logo light /></div>
        <div className="h-1 tricolor-bar" />
        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium opacity-85 hover:bg-sidebar-accent hover:opacity-100"
              activeProps={{ className: "bg-sidebar-accent !opacity-100 text-sidebar-primary" }}>
              <n.icon className="h-4 w-4" /> {n.label}
            </Link>
          ))}
        </nav>
        <button onClick={signOut} className="m-3 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm opacity-80 hover:bg-sidebar-accent"><LogOut className="h-4 w-4" /> लॉगआउट</button>
      </aside>

      <main className="mx-auto max-w-5xl px-4 py-5 lg:ml-64 lg:max-w-none lg:px-8">
        {loading ? <Skeleton className="h-40 w-full rounded-2xl" />
          : profile?.is_suspended ? <Suspended />
          : profile && !profile.onboarded ? <Onboarding />
          : children}
        <p className="mt-12 text-center text-[11px] text-muted-foreground">{DISCLAIMER}</p>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-card lg:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        {MOBILE.map((n) => (
          <Link key={n.to} to={n.to} className="flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold text-muted-foreground"
            activeProps={{ className: "!text-primary" }}>
            <n.icon className="h-5 w-5" />{n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

function Suspended() {
  return <div className="rounded-2xl border border-destructive/30 bg-card p-6"><h2 className="text-xl font-bold text-destructive">अकाउंट निलंबित है</h2><p className="mt-2 text-sm">कृपया सहायता के लिए support@biharboardmaster.in पर संपर्क करें।</p></div>;
}

function Onboarding() {
  const { user, profile, refresh } = useAuth();
  const [name, setName] = useState(profile?.full_name ?? "");
  const [p, setP] = useState<StudentPrefs>({ class_level: "", stream: "", medium: "hindi", session_label: "2026-27" });
  const [busy, setBusy] = useState(false);
  return (
    <div className="mx-auto max-w-md rounded-3xl border bg-card p-6 shadow-card">
      <h1 className="text-2xl font-bold text-navy">अपनी जानकारी पूरी करें</h1>
      <p className="mt-1 text-sm text-muted-foreground">ताकि हम सिर्फ़ आपकी कक्षा की सामग्री दिखाएँ।</p>
      <div className="mt-5 space-y-4">
        <div><label className="text-sm font-medium" htmlFor="on">पूरा नाम</label><input id="on" className="mt-1 h-11 w-full rounded-md border bg-background px-3" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <StudentFields v={p} set={setP} />
        <Button size="lg" variant="saffron" className="w-full" disabled={busy} onClick={async () => {
          const e = prefsError(p); if (e) return toast.error(e);
          if (name.trim().length < 2) return toast.error("नाम लिखें");
          setBusy(true);
          const { error } = await supabase.from("profiles").update({ full_name: name.trim(), class_level: Number(p.class_level), stream: p.class_level === "12" ? p.stream : null, medium: p.medium, session_label: p.session_label, onboarded: true }).eq("id", user!.id);
          setBusy(false);
          if (error) return toast.error(error.message);
          await refresh();
        }}>शुरू करें</Button>
      </div>
    </div>
  );
}
