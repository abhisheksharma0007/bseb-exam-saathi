import { supabase } from "@/integrations/supabase/client";

export async function audit(action: string, entity?: string, entity_id?: string, details?: Record<string, unknown>) {
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;
  await supabase.from("admin_audit_logs").insert({ actor_id: data.user.id, action, entity, entity_id, details: (details ?? null) as never });
}
export const STATUSES = ["draft", "under_review", "verified", "published", "rejected", "archived"] as const;
