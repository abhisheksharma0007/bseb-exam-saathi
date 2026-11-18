import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AuthCard } from "@/components/auth/AuthCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [
    { title: "नया पासवर्ड — Bihar Board Exam Saathi" }, { name: "description", content: "अपना नया पासवर्ड सेट करें।" },
    { property: "og:title", content: "नया पासवर्ड — Bihar Board Exam Saathi" }, { property: "og:description", content: "नया पासवर्ड सेट करें।" },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: () => {
    const nav = useNavigate();
    const [pw, setPw] = useState("");
    return (
      <AuthCard title="नया पासवर्ड सेट करें">
        <form className="space-y-4" onSubmit={async (e) => {
          e.preventDefault();
          if (pw.length < 8) return toast.error("कम से कम 8 अक्षर");
          const { error } = await supabase.auth.updateUser({ password: pw });
          if (error) return toast.error(error.message);
          toast.success("पासवर्ड बदल गया");
          nav({ to: "/dashboard" });
        }}>
          <div><Label htmlFor="p">नया पासवर्ड</Label><Input id="p" type="password" value={pw} onChange={(e) => setPw(e.target.value)} className="mt-1 h-11" /></div>
          <Button type="submit" size="lg" className="w-full">सेव करें</Button>
        </form>
      </AuthCard>
    );
  },
});
