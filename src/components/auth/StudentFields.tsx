import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

export type StudentPrefs = { class_level: string; stream: string; medium: string; session_label: string };

const Chip = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) => (
  <Button type="button" variant="outline" onClick={onClick} aria-pressed={active}
    className={`h-auto min-h-11 whitespace-normal px-2 py-2 text-sm ${active ? "border-primary bg-primary-soft text-primary" : "bg-card hover:border-primary/50"}`}>
    {active && <Check className="h-3.5 w-3.5" />}{children}
  </Button>
);

export function StudentFields({ v, set }: { v: StudentPrefs; set: (p: StudentPrefs) => void }) {
  return (
    <div className="space-y-4">
      <div>
        <Label>कक्षा</Label>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Chip active={v.class_level === "10"} onClick={() => set({ ...v, class_level: "10", stream: "" })}>कक्षा 10 (मैट्रिक)</Chip>
          <Chip active={v.class_level === "12"} onClick={() => set({ ...v, class_level: "12" })}>कक्षा 12 (इंटर)</Chip>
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
          {["2025-26", "2026-27"].map((s) => <Chip key={s} active={v.session_label === s} onClick={() => set({ ...v, session_label: s })}>{s}</Chip>)}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">बोर्ड: बिहार विद्यालय परीक्षा समिति (BSEB)</p>
    </div>
  );
}

export function prefsError(v: StudentPrefs) {
  if (!v.class_level) return "कक्षा चुनें";
  if (v.class_level === "12" && !v.stream) return "स्ट्रीम चुनें";
  return null;
}
