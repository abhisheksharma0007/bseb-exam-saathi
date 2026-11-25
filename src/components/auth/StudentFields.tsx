import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { academicPrefsError, type AcademicPrefs } from "@/lib/academics";
import { ICONS3D } from "@/lib/icons3d";
import { BoardSelect } from "@/components/app/BoardSelect";

export type StudentPrefs = AcademicPrefs;

const Chip = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) => (
  <Button type="button" variant="outline" onClick={onClick} aria-pressed={active}
    className={`h-auto min-h-11 whitespace-normal px-2 py-2 text-sm ${active ? "choice-active" : "bg-card hover:border-primary/50"}`}>
    {active && <Check className="h-3.5 w-3.5" />}{children}
  </Button>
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
      <div>
        <Label>कक्षा</Label>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Chip active={v.class_level === "10"} onClick={() => set({ ...v, class_level: "10", stream: "" })}>कक्षा 10</Chip>
          <Chip active={v.class_level === "12"} onClick={() => set({ ...v, class_level: "12" })}>कक्षा 12</Chip>
        </div>
      </div>
      {v.class_level === "12" && (
        <div>
          <Label>स्ट्रीम</Label>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {[["science", "Science"], ["arts", "Arts"], ["commerce", "Commerce"]].map(([k, l]) => (
              <Chip key={k} active={v.stream === k} onClick={() => set({ ...v, stream: k })}>{l}</Chip>
            ))}
          </div>
        </div>
      )}
      <div>
        <Label>माध्यम</Label>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Chip active={v.medium === "hindi"} onClick={() => set({ ...v, medium: "hindi" })}>हिंदी</Chip>
          <Chip active={v.medium === "english"} onClick={() => set({ ...v, medium: "english" })}>English</Chip>
        </div>
      </div>
      <div>
        <Label>सत्र</Label>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {sessionOptions.map((s) => <Chip key={s} active={v.session_label === s} onClick={() => set({ ...v, session_label: s })}>{s}</Chip>)}
        </div>
      </div>
    </div>
  );
}

export function prefsError(v: StudentPrefs) {
  return academicPrefsError(v);
}
