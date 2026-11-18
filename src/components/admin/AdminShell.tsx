import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ArrowLeft, Bot, BookOpen, ClipboardList, Crown, FileQuestion, LayoutDashboard, LifeBuoy, Megaphone, ScrollText, Lightbulb, Settings, Users } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Logo } from "@/components/site/Logo";
import { Skeleton } from "@/components/ui/skeleton";

const NAV = [
  { to: "/admin", l: "ओवरव्यू", i: LayoutDashboard, exact: true },
  { to: "/admin/insights", l: "इनसाइट्स", i: Lightbulb },
  { to: "/admin/students", l: "छात्र", i: Users },
  { to: "/admin/academic", l: "कक्षा व विषय", i: BookOpen },
  { to: "/admin/questions", l: "प्रश्न बैंक", i: FileQuestion },
  { to: "/admin/tests", l: "मॉक टेस्ट", i: ClipboardList },
  { to: "/admin/announcements", l: "घोषणाएँ", i: Megaphone },
  { to: "/admin/ai", l: "AI कंट्रोल", i: Bot },
  { to: "/admin/plans", l: "सब्सक्रिप्शन", i: Crown },
  { to: "/admin/support", l: "सपोर्ट", i: LifeBuoy },
  { to: "/admin/settings", l: "सेटिंग्स व रोल", i: Settings },
  { to: "/admin/audit", l: "ऑडिट लॉग", i: ScrollText },
] as const;

export function AdminShell({ children }: { children: ReactNode }) {
  const { loading, isStaff, roles } = useAuth();
  if (loading) return <div className="p-6"><Skeleton className="h-40" /></div>;
  if (!isStaff) return (
    <div className="grid min-h-screen place-items-center p-6 text-center">
      <div><h1 className="text-2xl font-bold">पहुँच नहीं है</h1><p className="mt-2 text-muted-foreground">यह पेज केवल अधिकृत एडमिन के लिए है।</p><Link to="/dashboard" className="mt-4 inline-block text-primary">डैशबोर्ड पर जाएँ</Link></div>
    </div>
  );
  return (
    <div className="min-h-screen bg-muted/40">
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col bg-sidebar text-sidebar-foreground lg:flex">
        <div className="flex h-14 items-center px-4"><Logo light /></div>
        <p className="px-4 text-[11px] uppercase tracking-wider opacity-60">Admin · {roles.filter((r) => r !== "student").join(", ")}</p>
        <nav className="mt-2 flex-1 space-y-0.5 overflow-y-auto p-2">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: "exact" in n }} className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm opacity-85 hover:bg-sidebar-accent" activeProps={{ className: "bg-sidebar-accent !opacity-100 text-sidebar-primary" }}>
              <n.i className="h-4 w-4" />{n.l}
            </Link>
          ))}
        </nav>
        <Link to="/dashboard" className="m-2 flex items-center gap-2 rounded-lg px-3 py-2 text-sm opacity-80 hover:bg-sidebar-accent"><ArrowLeft className="h-4 w-4" /> छात्र ऐप</Link>
      </aside>
      <div className="lg:pl-60">
        <div className="flex gap-1 overflow-x-auto border-b bg-card p-2 lg:hidden">
          {NAV.map((n) => <Link key={n.to} to={n.to} activeOptions={{ exact: "exact" in n }} className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold" activeProps={{ className: "bg-primary text-primary-foreground" }}>{n.l}</Link>)}
        </div>
        <main className="p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
