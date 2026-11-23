import { useState } from "react";
import { Flag, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitContentReport } from "@/lib/content-reports";

export function ContentReportButton({ contentType, contentId = null, excerpt = "", label = "रिपोर्ट करें" }: {
  contentType: "ai" | "note" | "question"; contentId?: string | null; excerpt?: string; label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit() {
    if (busy) return;
    setBusy(true); setError("");
    try {
      await submitContentReport({ contentType, contentId, excerpt: excerpt.slice(0, 12000), reason });
      setOpen(false); setReason(""); toast.success("रिपोर्ट टीम को भेज दी गई। धन्यवाद!");
    } catch (e) { setError(e instanceof Error ? e.message : "रिपोर्ट नहीं गई। फिर कोशिश करें।"); }
    finally { setBusy(false); }
  }
  return <Dialog open={open} onOpenChange={(value) => { if (!busy) { setOpen(value); setError(""); } }}>
    <DialogTrigger asChild><Button variant="ghost" size="sm" aria-label={label}><Flag className="h-4 w-4" />{label}</Button></DialogTrigger>
    <DialogContent className="max-w-md">
      <DialogHeader><DialogTitle>सामग्री की रिपोर्ट</DialogTitle><DialogDescription>गलत, असुरक्षित या अनुचित सामग्री के बारे में टीम को बताएँ।</DialogDescription></DialogHeader>
      <Label htmlFor="report-reason">क्या समस्या है?</Label>
      <Textarea id="report-reason" rows={4} maxLength={2000} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="गलत उत्तर, अनुचित सामग्री या दूसरी समस्या…" />
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button onClick={submit} disabled={busy || reason.trim().length < 3}>{busy && <LoaderCircle className="animate-spin" />}{busy ? "भेज रहे हैं…" : "रिपोर्ट भेजें"}</Button>
    </DialogContent>
  </Dialog>;
}