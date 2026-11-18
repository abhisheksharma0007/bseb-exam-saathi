import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AuthCard, GoogleButton } from "@/components/auth/AuthCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [
    { title: "लॉगिन — Bihar Board Exam Saathi" }, { name: "description", content: "अपने Bihar Board Exam Saathi अकाउंट में लॉगिन करें।" },
    { property: "og:title", content: "लॉगिन — Bihar Board Exam Saathi" }, { property: "og:description", content: "अपनी तैयारी जारी रखें।" },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Login,
});

function Login() {
  const nav = useNavigate();
  const { user } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (user) nav({ to: "/dashboard" }); }, [user, nav]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) return toast.error(error.message.includes("confirm") ? "पहले ईमेल कन्फ़र्म करें" : "ईमेल या पासवर्ड गलत है");
    nav({ to: "/dashboard" });
  }

  return (
    <AuthCard title="वापसी पर स्वागत है" subtitle="अपनी तैयारी जारी रखें">
      <form onSubmit={submit} className="space-y-4">
        <div><Label htmlFor="email">ईमेल</Label><Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 h-11" /></div>
        <div><Label htmlFor="pw">पासवर्ड</Label><Input id="pw" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 h-11" /></div>
        <Button type="submit" size="lg" className="w-full" disabled={busy}>{busy ? "लॉगिन हो रहा है…" : "लॉगिन"}</Button>
      </form>
      <div className="my-4 text-center text-xs text-muted-foreground">या</div>
      <GoogleButton />
      <div className="mt-5 flex justify-between text-sm">
        <Link to="/forgot-password" className="text-primary">पासवर्ड भूल गए?</Link>
        <Link to="/register" className="font-semibold text-primary">नया अकाउंट</Link>
      </div>
    </AuthCard>
  );
}
