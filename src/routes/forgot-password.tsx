import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AuthCard } from "@/components/auth/AuthCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [
    { title: "पासवर्ड भूल गए — Bihar Board Exam Saathi" }, { name: "description", content: "अपना पासवर्ड रीसेट करें।" },
    { property: "og:title", content: "पासवर्ड रीसेट — Bihar Board Exam Saathi" }, { property: "og:description", content: "ईमेल से नया पासवर्ड सेट करें।" },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: () => {
    const [email, setEmail] = useState("");
    const [sent, setSent] = useState(false);
    return (
      <AuthCard title="पासवर्ड रीसेट" subtitle="अपना ईमेल लिखें, हम रीसेट लिंक भेजेंगे">
        {sent ? <p>रीसेट लिंक भेज दिया गया है। अपना ईमेल देखें।</p> : (
          <form className="space-y-4" onSubmit={async (e) => {
            e.preventDefault();
            const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
            if (error) return toast.error(error.message);
            setSent(true);
          }}>
            <div><Label htmlFor="e">ईमेल</Label><Input id="e" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 h-11" /></div>
            <Button type="submit" size="lg" className="w-full">लिंक भेजें</Button>
          </form>
        )}
        <Link to="/login" className="mt-4 block text-sm text-primary">← लॉगिन पर वापस</Link>
      </AuthCard>
    );
  },
});
