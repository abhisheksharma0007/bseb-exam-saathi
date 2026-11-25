import { Label } from "@/components/ui/label";
import { Check } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { academicPrefsError, type AcademicPrefs } from "@/lib/academics";
import { ICONS3D } from "@/lib/icons3d";
import { BoardSelect } from "@/components/app/BoardSelect";

export type StudentPrefs = AcademicPrefs;

type Tone = "blue" | "saffron" | "green" | "pink";
const Chip = ({ active, onClick, children, sub, tone = "blue" }: { active: boolean; onClick: () => void; children: React.ReactNode; sub?: string; tone?: Tone }) => (
  <button type="button" onClick={onClick} aria-pressed={active} data-tone={tone}
    className={`pick-tile ${active ? "pick-tile-on" : ""}`}>
    <span className="pick-dot" aria-hidden>{active && <Check className="h-3 w-3" strokeWidth={3} />}</span>
    <span className="min-w-0 text-left"><span className="block font-bold leading-tight">{children}</span>{sub && <span className="block text-[11px] font-medium opacity-70">{sub}</span>}</span>
  </button>
);

const Group = ({ n, label, tone, children }: { n: number; label: string; tone: Tone; children: React.ReactNode }) => (
  <fieldset className="pick-group" data-tone={tone}>
    <legend className="mb-2 flex items-center gap-2 text-sm font-bold text-navy"><span className="pick-num">{n}</span>{label}</legend>
    {children}
  </fieldset>
);

export function StudentFields({ v, set }: { v: StudentPrefs; set: (p: StudentPrefs) => void }) {
  const sessions = useQuery({ queryKey: ["student-sessions"], queryFn: async () => {
    const { data, error } = await supabase.from("academic_sessions").select("label").order("label", { ascending: false });
    if (error) throw error;
    return data.map((s) => s.label);
  } });
  const sessionOptions = [...new Set([...(sessions.data ?? []), ...(v.session_label ? [v.session_label] : [])])];
  return (
    <div className="space-y-4">
      <div className="border-b pb-4">
        <div className="mb-3 flex items-center gap-3"><img src={ICONS3D.study} alt="" width={44} height={44} /><div><p className="font-bold text-navy">आपका बोर्ड, आपकी तैयारी</p><p className="text-xs text-muted-foreground">कक्षा 10 और 12 · भारत</p></div></div>
        <Label htmlFor="student-board">शिक्षा बोर्ड</Label>
        <div className="mt-2"><BoardSelect id="student-board" label="शिक्षा बोर्ड" value={v.board_code} onChange={(board_code) => set({ ...v, board_code })} /></div>
      </div>
      <Group n={1} label="कक्षा" tone="blue">
        <div className="grid grid-cols-2 gap-2">
          <Chip tone="blue" sub="माध्यमिक" active={v.class_level === "10"} onClick={() => set({ ...v, class_level: "10", stream: "" })}>कक्षा 10</Chip>
          <Chip tone="blue" sub="उच्च माध्यमिक" active={v.class_level === "12"} onClick={() => set({ ...v, class_level: "12" })}>कक्षा 12</Chip>
        </div>
      </Group>
      {v.class_level === "12" && (
        <Group n={2} label="स्ट्रीम" tone="saffron">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {[["science", "Science", "PCM / PCB"], ["arts", "Arts", "Humanities"], ["commerce", "Commerce", "Accounts · Business"]].map(([k, l, d]) => (
              <Chip tone="saffron" key={k} sub={d} active={v.stream === k} onClick={() => set({ ...v, stream: k })}>{l}</Chip>
            ))}
          </div>
        </Group>
      )}
      <Group n={v.class_level === "12" ? 3 : 2} label="माध्यम" tone="green">
        <div className="grid grid-cols-2 gap-2">
          <Chip tone="green" sub="Hindi medium" active={v.medium === "hindi"} onClick={() => set({ ...v, medium: "hindi" })}>हिंदी</Chip>
          <Chip tone="green" sub="अंग्रेज़ी माध्यम" active={v.medium === "english"} onClick={() => set({ ...v, medium: "english" })}>English</Chip>
        </div>
      </Group>
      <Group n={v.class_level === "12" ? 4 : 3} label="सत्र" tone="pink">
        <div className="grid grid-cols-2 gap-2">
          {sessionOptions.map((s, i) => <Chip tone="pink" key={s} sub={i === 0 ? "वर्तमान सत्र" : "पिछला सत्र"} active={v.session_label === s} onClick={() => set({ ...v, session_label: s })}>{s}</Chip>)}
        </div>
      </Group>
    </div>
  );
}

export function prefsError(v: StudentPrefs) {
  return academicPrefsError(v);
}
