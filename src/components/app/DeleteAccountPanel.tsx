import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { LoaderCircle, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

export function DeleteAccountPanel() {
  const { user, profile, refresh, isStaff } = useAuth();
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const request = useQuery({ queryKey: ["deletion-request", user?.id], enabled: !!user,
    queryFn: async () => { if (!user) return null; const { data, error } = await supabase.from("account_deletion_requests").select("id,status,created_at").eq("user_id", user.id).maybeSingle(); if (error) throw error; return data; },
  });
  async function submit() {
    if (!user || busy) return;
    setBusy(true); setError("");
    try {
      const { error: rpcError } = await supabase.rpc("request_account_deletion");
      if (rpcError) throw new Error("अनुरोध नहीं भेजा गया। फिर कोशिश करें।");
      await qc.invalidateQueries({ queryKey: ["deletion-request", user.id] });
      await refresh(); toast.success("अनुरोध दर्ज हुआ। टीम इसे सत्यापित करके पूरा करेगी।");
    } catch (e) { setError(e instanceof Error ? e.message : "अनुरोध नहीं गया"); }
    finally { setBusy(false); }
  }
  if (isStaff) return <p className="text-sm text-muted-foreground">Staff अकाउंट हटाने से पहले Super Admin से जिम्मेदारी हस्तांतरण करवाएँ।</p>;
  return <div className="space-y-3">
    <p className="text-sm text-muted-foreground">अकाउंट हटने पर आपकी प्रोफ़ाइल, प्रगति, टेस्ट, AI बातचीत और अपलोड की गई फ़ाइलें हट जाएँगी। यह वापस नहीं होगा।</p>
    {request.isError && <p role="alert" className="text-sm text-destructive">अनुरोध की स्थिति नहीं मिली। <Button variant="ghost" size="sm" onClick={() => request.refetch()}>फिर कोशिश करें</Button></p>}
    {request.data ? <p role="status" className="text-sm font-medium text-destructive">अनुरोध {new Date(request.data.created_at).toLocaleDateString("hi-IN")} को दर्ज हुआ। {request.data.status === "processing" ? "हटाने की प्रक्रिया चल रही है।" : request.data.status === "failed" ? "टीम को प्रक्रिया दोबारा पूरी करनी है।" : "टीम की समीक्षा बाकी है।"}</p> : <>
      {profile?.deletion_requested_at && <p className="text-sm text-muted-foreground">पहले का अनुरोध मिला; नई प्रक्रिया में पुष्टि करने के लिए फिर अनुरोध भेजें।</p>}
      <AlertDialog><AlertDialogTrigger asChild><Button variant="outline" className="text-destructive" disabled={busy || request.isPending || request.isError}><Trash2 />अकाउंट हटाने का अनुरोध</Button></AlertDialogTrigger>
        <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>अकाउंट और डेटा हटाना है?</AlertDialogTitle><AlertDialogDescription>यह आपके लॉगिन किए हुए अकाउंट का अनुरोध है। पूरा होने पर पढ़ाई का डेटा और अकाउंट वापस नहीं मिलेंगे।</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>अभी नहीं</AlertDialogCancel><AlertDialogAction onClick={submit}>हाँ, अनुरोध भेजें</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>}
    {busy && <p role="status" className="flex items-center gap-2 text-sm"><LoaderCircle className="h-4 w-4 animate-spin" />अनुरोध भेज रहे हैं…</p>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </div>;
}