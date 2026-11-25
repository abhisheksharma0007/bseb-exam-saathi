import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { MailCheck } from "lucide-react";
import { AuthCard, GoogleButton } from "@/components/auth/AuthCard";
import { StudentFields, prefsError, type StudentPrefs } from "@/components/auth/StudentFields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [
    { title: "रजिस्टर करें — Bihar Board Exam Saathi" }, { name: "description", content: "CBSE, BSEB और अन्य बोर्ड की कक्षा 10 या 12 के लिए अकाउंट बनाएँ।" },
    { property: "og:title", content: "रजिस्टर करें — Bihar Board Exam Saathi" }, { property: "og:description", content: "मुफ़्त में तैयारी शुरू करें।" },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Register,
});

const schema = z.object({
  full_name: z.string().trim().min(2, "पूरा नाम लिखें").max(80),
  email: z.string().trim().email("सही ईमेल लिखें"),
  mobile: z.string().trim().regex(/^$|^[6-9]\d{9}$/, "10 अंकों का मोबाइल नंबर लिखें"),
  password: z.string().min(8, "पासवर्ड कम से कम 8 अक्षर का हो"),
});

function Register() {
  const [f, setF] = useState({ full_name: "", email: "", mobile: "", password: "" });
  const [p, setP] = useState<StudentPrefs>({ board_code: "", class_level: "", stream: "", medium: "hindi", session_label: "2026-27" });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = schema.safeParse(f);
    if (!r.success) return toast.error(r.error.issues[0].message);
    const pe = prefsError(p);
    if (pe) return toast.error(pe);
    setBusy(true);
    const { error } = await supabase.auth.signUp({
      email: r.data.email, password: r.data.password,
      options: { emailRedirectTo: window.location.origin + "/dashboard", data: { full_name: r.data.full_name, mobile: r.data.mobile, ...p } },
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    setSent(true);
  }

  if (sent) return (
    <AuthCard title="ईमेल चेक करें">
      <div className="text-center">
        <MailCheck className="mx-auto h-12 w-12 text-leaf" />
        <p className="mt-3">हमने <strong>{f.email}</strong> पर कन्फ़र्मेशन लिंक भेजा है। लिंक पर क्लिक करते ही आप अपने डैशबोर्ड पर पहुँच जाएँगे।</p>
        <p className="mt-2 text-sm text-muted-foreground">ईमेल न दिखे तो स्पैम फ़ोल्डर देखें।</p>
      </div>
    </AuthCard>
  );

  return (
    <AuthCard title="अकाउंट बनाएँ" subtitle="आपके बोर्ड की तैयारी, आपके हिसाब से">
      <GoogleButton />
      <div className="my-4 text-center text-xs text-muted-foreground">या ईमेल से</div>
      <form onSubmit={submit} className="space-y-4">
        <div><Label htmlFor="n">पूरा नाम</Label><Input id="n" value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} className="mt-1 h-11" /></div>
        <div><Label htmlFor="e">ईमेल</Label><Input id="e" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className="mt-1 h-11" /></div>
        <div><Label htmlFor="m">मोबाइल (वैकल्पिक)</Label><Input id="m" inputMode="numeric" value={f.mobile} onChange={(e) => setF({ ...f, mobile: e.target.value })} className="mt-1 h-11" /></div>
        <div><Label htmlFor="p">पासवर्ड</Label><Input id="p" type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} className="mt-1 h-11" /></div>
        <StudentFields v={p} set={setP} />
        <Button type="submit" size="lg" variant="saffron" className="w-full" disabled={busy}>{busy ? "बन रहा है…" : "रजिस्टर करें"}</Button>
      </form>
      <p className="mt-5 text-center text-sm">पहले से अकाउंट है? <Link to="/login" className="font-semibold text-primary">लॉगिन</Link></p>
    </AuthCard>
  );
}
