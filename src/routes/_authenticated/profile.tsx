import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { LogOut, UserRound, Save, ShieldCheck, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { myProgressQuery } from "@/lib/queries";
import { StudentFields, prefsError, type StudentPrefs } from "@/components/auth/StudentFields";
import { Card, PageHeader } from "@/components/app/ui";
import { ICONS3D } from "@/lib/icons3d";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({ meta: [{"title": "प्रोफ़ाइल और प्रगति — Bihar Board Exam Saathi"}, {"name": "description", "content": "आपकी जानकारी और प्रगति"}, {"property": "og:title", "content": "प्रोफ़ाइल और प्रगति — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "आपकी जानकारी और प्रगति"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: Profile,
});

function Profile() {
  const { profile, user, refresh } = useAuth();
  const nav = useNavigate();
  const prog = useQuery(myProgressQuery(user?.id));
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [goal, setGoal] = useState(60);
  const [visible, setVisible] = useState(true);
  const [saving, setSaving] = useState(false);
  const [p, setP] = useState<StudentPrefs>({ class_level: "", stream: "", medium: "hindi", session_label: "" });
  useEffect(() => {
    if (!profile) return;
    setName(profile.full_name); setMobile(profile.mobile ?? ""); setGoal(profile.daily_goal_minutes); setVisible(profile.leaderboard_visible);
    setP({ class_level: String(profile.class_level ?? ""), stream: profile.stream ?? "", medium: profile.medium, session_label: profile.session_label ?? "" });
  }, [profile]);

  async function save() {
    if (!user || saving) return;
    const e = prefsError(p); if (e) return toast.error(e);
    if (mobile && !/^[6-9]\d{9}$/.test(mobile)) return toast.error("सही मोबाइल नंबर लिखें");
    setSaving(true);
    try {
      const { error } = await supabase.from("profiles").update({ full_name: name.trim(), mobile: mobile || null, daily_goal_minutes: Math.max(10, Math.min(600, goal)), leaderboard_visible: visible, class_level: Number(p.class_level), stream: p.class_level === "12" ? p.stream : null, medium: p.medium, session_label: p.session_label }).eq("id", user.id);
      if (error) throw error;
      await refresh(); toast.success("सेव हो गया");
    } catch (error) { toast.error((error as Error).message); }
    finally { setSaving(false); }
  }
  async function requestDeletion() {
    if (!confirm("क्या आप सच में अपना अकाउंट और डेटा हटाने का अनुरोध करना चाहते हैं?")) return;
    await supabase.from("profiles").update({ deletion_requested_at: new Date().toISOString() }).eq("id", user!.id);
    await supabase.from("support_tickets").insert({ user_id: user!.id, category: "deletion_request", subject: "अकाउंट हटाने का अनुरोध", message: `User ${user!.email} ने अकाउंट और डेटा हटाने का अनुरोध किया।` });
    toast.success("अनुरोध भेजा गया। 30 दिनों में पूरा होगा।"); refresh();
  }

  const ans = prog.data?.answers ?? [];
  const correct = ans.filter((a) => a.is_correct).length;
  return (
    <div className="space-y-4">
      <PageHeader title="मेरी प्रोफ़ाइल" subtitle="आपकी जानकारी, पढ़ाई की पसंद और प्रगति" />
      <section className="profile-hero flex items-center gap-4"><span className="profile-avatar">{profile?.full_name?.slice(0, 1) || <UserRound />}</span><div className="min-w-0"><h2 className="font-bold">{profile?.full_name}</h2><p className="break-all text-sm opacity-85">{user?.email}</p><p className="profile-badge">BSEB · कक्षा {profile?.class_level} · {profile?.session_label}</p></div></section>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {([["कुल प्रश्न हल", ans.length, ICONS3D.mcq], ["सटीकता", ans.length ? `${Math.round((correct / ans.length) * 100)}%` : "—", ICONS3D.vvi], ["पूरे अध्याय", (prog.data?.chapters ?? []).filter((c) => c.completed).length, ICONS3D.study], ["XP", profile?.xp ?? 0, ICONS3D.progress]] as const).map(([l, v, img], i) => (
          <div key={l} className="profile-stat" data-c={i}><img src={img} alt="" width={160} height={160} loading="lazy" className="h-11 w-11 object-contain" /><div><p className="text-xs font-medium opacity-90">{l}</p><p className="font-display text-2xl font-bold">{v}</p></div></div>
        ))}
      </div>
      <section className="profile-panel space-y-5">
        <h2 className="profile-panel-title"><span data-c={0}><img src={ICONS3D.profile} alt="" width={160} height={160} /></span>मेरी जानकारी</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div><Label htmlFor="pn">नाम</Label><Input id="pn" value={name} onChange={(e) => setName(e.target.value)} className="mt-1" /></div>
          <div><Label htmlFor="pm">मोबाइल</Label><Input id="pm" value={mobile} onChange={(e) => setMobile(e.target.value)} className="mt-1" /></div>
          <div><Label htmlFor="pg">रोज़ का लक्ष्य (मिनट)</Label><Input id="pg" type="number" value={goal} onChange={(e) => setGoal(Number(e.target.value))} className="mt-1" /></div>
          <div className="flex items-center gap-3 pt-6"><Switch checked={visible} onCheckedChange={setVisible} id="lv" /><Label htmlFor="lv">लीडरबोर्ड पर नाम दिखाएँ</Label></div>
        </div>
        <StudentFields v={p} set={setP} />
        <Button onClick={save} disabled={saving} variant="saffron" size="lg" className="w-full sm:w-auto">{saving ? <LoaderCircle className="animate-spin" /> : <Save />}{saving ? "सेव हो रहा है…" : "बदलाव सेव करें"}</Button>
      </section>
      <section className="profile-panel space-y-3">
        <h2 className="profile-panel-title"><span data-c={1} className="nav-chip"><ShieldCheck className="h-5 w-5" /></span>अकाउंट और सुरक्षा</h2>
        <Button variant="outline" className="w-full justify-start sm:w-auto" onClick={async () => { await supabase.auth.signOut(); nav({ to: "/login" }); }}><LogOut /> लॉगआउट</Button>
        <div>{profile?.deletion_requested_at ? <p className="text-sm text-destructive">हटाने का अनुरोध {new Date(profile.deletion_requested_at).toLocaleDateString("hi-IN")} को भेजा गया।</p>
          : <Button variant="ghost" className="w-full justify-start text-destructive hover:bg-destructive/10 sm:w-auto" onClick={requestDeletion}>अकाउंट हटाने का अनुरोध</Button>}</div>
      </section>
    </div>
  );
}
