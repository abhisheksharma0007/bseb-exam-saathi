import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type AppRole = Database["public"]["Enums"]["app_role"];

type AuthState = {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  roles: AppRole[];
  loading: boolean;
  isStaff: boolean;
  refresh: () => Promise<void>;
};

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [loading, setLoading] = useState(true);
  const loadedId = useRef<string | null | undefined>(undefined);
  const generation = useRef(0);
  const inFlight = useRef<{ id: string; promise: Promise<void> } | null>(null);

  async function load(s: Session | null, force = false) {
    const id = s?.user.id ?? null;
    if (!id) { generation.current++; loadedId.current = null; inFlight.current = null; setProfile(null); setRoles([]); setLoading(false); return; }
    if (inFlight.current?.id === id) return inFlight.current.promise;
    if (!force && loadedId.current === id) return;
    const current = ++generation.current;
    if (loadedId.current !== id) { setLoading(true); setProfile(null); setRoles([]); }
    const promise = (async () => {
      try {
        const [{ data: p, error: pe }, { data: r, error: re }] = await Promise.all([
          supabase.from("profiles").select("*").eq("id", id).maybeSingle(),
          supabase.from("user_roles").select("role").eq("user_id", id),
        ]);
        if (current !== generation.current) return;
        setProfile(p ?? null); setRoles((r ?? []).map((x) => x.role));
        if (!pe && !re) loadedId.current = id;
      } finally {
        if (current === generation.current) { setLoading(false); inFlight.current = null; }
      }
    })();
    inFlight.current = { id, promise };
    return promise;
  }

  useEffect(() => {
    let active = true;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      const timer = setTimeout(() => { timers.delete(timer); if (active) void load(s, event === "USER_UPDATED"); }, 0);
      timers.add(timer);
    });
    supabase.auth.getSession().then(({ data }) => { if (active) { setSession(data.session); void load(data.session); } });
    return () => { active = false; generation.current++; inFlight.current = null; timers.forEach(clearTimeout); sub.subscription.unsubscribe(); };
  }, []);

  const isStaff = roles.some((r) => r !== "student");
  return (
    <Ctx.Provider value={{ session, user: session?.user ?? null, profile, roles, loading, isStaff, refresh: () => load(session, true) }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth outside AuthProvider");
  return c;
}
