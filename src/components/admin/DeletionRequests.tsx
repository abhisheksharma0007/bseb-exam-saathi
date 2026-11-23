import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Trash2, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { processAccountDeletion } from "@/lib/account.functions";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function DeletionRequests() {
  const { roles } = useAuth();
  const allowed = roles.some((r) => r === "super_admin" || r === "support_admin");
  const qc = useQueryClient();
  const process = useServerFn(processAccountDeletion);
  const [selected, setSelected] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const requests = useQuery({ queryKey: ["adm-deletions"], enabled: allowed, queryFn: async () => {
    const { data, error } = await supabase.from("account_deletion_requests").select("id,user_id,status,created_at").order("created_at").limit(100);
    if (error) throw error; return data ?? [];
  } });
  const profiles = useQuery({ queryKey: ["adm-deletion-names", requests.data?.map((r) => r.user_id)], enabled: allowed && !!requests.data?.length,
    queryFn: async () => { const { data, error } = await supabase.from("profiles").select("id,full_name").in("id", (requests.data ?? []).map((r) => r.user_id)); if (error) throw error; return data ?? []; },
  });
  async function complete() {
    if (!selected || confirmation !== "DELETE" || busy) return;
    setBusy(true); setError("");
    try {
      await process({ data: { requestId: selected, confirmation: "DELETE" } });
      setSelected(null); setConfirmation("");
      for (const key of ["adm-deletions", "adm-tickets", "adm-reports", "adm-content-reports", "adm-students"]) await qc.invalidateQueries({ queryKey: [key] });
      toast.success("अकाउंट और छात्र डेटा हटा दिया गया।");
    } catch (e) { setError(e instanceof Error ? e.message : "प्रक्रिया पूरी नहीं हुई"); }
    finally { setBusy(false); }
  }
  if (!allowed) return <p className="py-4 text-sm text-muted-foreground">Account deletion केवल Support Admin और Super Admin कर सकते हैं।</p>;
  return <div className="space-y-3 py-3">
    {requests.isPending ? <p role="status">अनुरोध देख रहे हैं…</p> : requests.isError ? <p role="alert">अनुरोध नहीं मिले। <Button variant="outline" onClick={() => requests.refetch()}>फिर कोशिश करें</Button></p> : !requests.data?.length ? <p className="text-sm text-muted-foreground">अभी कोई pending deletion request नहीं है।</p> : requests.data.map((r) => <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 border-b py-4">
      <div><p className="font-semibold">{profiles.data?.find((p) => p.id === r.user_id)?.full_name ?? "छात्र अकाउंट"}</p><p className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString("hi-IN")} · {r.status}</p></div>
      <Button variant="outline" size="sm" onClick={() => { setSelected(r.id); setConfirmation(""); setError(""); }}><Trash2 />सत्यापित करके हटाएँ</Button>
    </div>)}
    <Dialog open={!!selected} onOpenChange={(open) => { if (!open && !busy) setSelected(null); }}><DialogContent>
      <DialogHeader><DialogTitle>अकाउंट स्थायी रूप से हटाना</DialogTitle><DialogDescription>छात्र का अनुरोध और पहचान सत्यापित करें। अकाउंट बंद होगा, फ़ाइलें और छात्र डेटा हटेंगे, फिर लॉगिन हटेगा। वापस नहीं होगा।</DialogDescription></DialogHeader>
      <Label htmlFor="confirm-delete">पुष्टि के लिए DELETE लिखें</Label><Input id="confirm-delete" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} autoComplete="off" />
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button variant="destructive" disabled={busy || confirmation !== "DELETE"} onClick={complete}>{busy ? <LoaderCircle className="animate-spin" /> : <Trash2 />}{busy ? "हटा रहे हैं…" : "अकाउंट और डेटा हटाएँ"}</Button>
    </DialogContent></Dialog>
  </div>;
}