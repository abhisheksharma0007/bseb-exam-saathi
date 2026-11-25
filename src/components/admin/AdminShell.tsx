import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ArrowLeft, Bot, BookOpen, ClipboardList, Crown, FileQuestion, LayoutDashboard, LifeBuoy, Megaphone, ScrollText, Lightbulb, Settings, Users, Menu, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Logo } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetTrigger, SheetContent, SheetTitle, SheetDescription, SheetClose } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";

const NAV = [
  { to: "/admin", l: "ओवरव्यू", i: LayoutDashboard, exact: true },
  { to: "/admin/insights", l: "इनसाइट्स", i: Lightbulb },
  { to: "/admin/students", l: "छात्र", i: Users },
  { to: "/admin/academic", l: "कक्षा व विषय", i: BookOpen },
  { to: "/admin/resources", l: "स्रोत सामग्री", i: ScrollText },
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
    <div className="app-workspace min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r bg-sidebar text-sidebar-foreground lg:flex">
        <div className="flex h-20 items-center border-b px-4"><Logo /></div>
        <p className="px-4 pt-4 text-xs text-muted-foreground">Admin · {roles.filter((r) => r !== "student").join(", ")}</p>
        <nav className="mt-2 flex-1 space-y-0.5 overflow-y-auto p-2">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: "exact" in n }} className="app-nav-link flex min-h-11 items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent" activeProps={{ className: "bg-sidebar-accent !opacity-100 text-sidebar-primary" }}>
              <n.i className="h-4 w-4" />{n.l}
            </Link>
          ))}
        </nav>
        <Link to="/dashboard" className="m-2 flex items-center gap-2 rounded-lg px-3 py-2 text-sm opacity-80 hover:bg-sidebar-accent"><ArrowLeft className="h-4 w-4" /> छात्र ऐप</Link>
      </aside>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-card px-4 md:px-6">
          <div className="flex items-center gap-2">
            <Sheet><SheetTrigger asChild><Button variant="ghost" size="icon" className="lg:hidden" aria-label="एडमिन मेनू"><Menu /></Button></SheetTrigger><SheetContent side="left" className="flex flex-col px-3"><SheetTitle className="text-left">एडमिन पैनल</SheetTitle><SheetDescription className="text-left">Bihar Board Exam Saathi</SheetDescription><nav className="mt-3 flex-1 overflow-y-auto">{NAV.map((n) => <SheetClose asChild key={n.to}><Link to={n.to} activeOptions={{ exact: "exact" in n }} className="app-nav-link flex min-h-11 items-center gap-3 rounded-md px-3 text-sm"><n.i className="h-4 w-4" />{n.l}</Link></SheetClose>)}</nav><Button asChild variant="outline"><Link to="/dashboard"><ArrowLeft /> छात्र ऐप</Link></Button></SheetContent></Sheet>
            <ShieldCheck className="hidden h-5 w-5 text-primary sm:block" /><span className="font-semibold">एडमिन पैनल</span>
          </div><Button asChild variant="outline" size="sm"><Link to="/dashboard"><ArrowLeft /> छात्र ऐप</Link></Button>
        </header>
        <main className="app-content p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
