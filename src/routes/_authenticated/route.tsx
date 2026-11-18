import { createFileRoute, Outlet, redirect, useLocation } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/app/AppShell";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    // getSession reads the locally stored session (no network round-trip per navigation); RLS still verifies every request server-side.
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw redirect({ to: "/login" });
  },
  component: () => {
    const loc = useLocation();
    if (loc.pathname.startsWith("/admin")) return <Outlet />;
    return <AppShell><Outlet /></AppShell>;
  },
});
