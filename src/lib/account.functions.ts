import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { canProcessDeletion, executeDeletion } from "./account-deletion";

export const processAccountDeletion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ requestId: z.string().uuid(), confirmation: z.literal("DELETE") }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: roles, error: rolesError } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId);
    if (rolesError || !roles?.some((r) => r.role === "super_admin" || r.role === "support_admin")) throw new Error("अनुमति नहीं है");
    const { data: request, error } = await context.supabase.from("account_deletion_requests").select("id,user_id,status,updated_at").eq("id", data.requestId).single();
    if (error || !request) throw new Error("अनुरोध नहीं मिला");
    const { data: targetStaff, error: staffError } = await context.supabase.rpc("is_staff", { _user_id: request.user_id });
    if (staffError || !canProcessDeletion(roles.map((r) => r.role), context.userId, request.user_id, !!targetStaff)) throw new Error("इस अकाउंट को यहाँ से नहीं हटा सकते");
    const { supabaseAdmin: admin } = await import("@/integrations/supabase/client.server");
    // Compare-and-set prevents two administrators processing the same request.
    const stale = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    if (request.status === "processing" && request.updated_at >= stale) throw new Error("यह अनुरोध पहले से चल रहा है");
    const { data: claimed, error: claimError } = await admin.from("account_deletion_requests")
      .update({ status: "processing", updated_at: new Date().toISOString() })
      .eq("id", request.id).eq("updated_at", request.updated_at).select("id").maybeSingle();
    if (claimError || !claimed) throw new Error("अनुरोध अभी लॉक नहीं हुआ। फिर कोशिश करें");
    const uid = request.user_id;
    try {
      await executeDeletion({
        lock: async () => {
          const { data: account, error: lookupError } = await admin.auth.admin.getUserById(uid);
          if (lookupError && lookupError.status !== 404) throw lookupError;
          if (account?.user) {
            const { error: banError } = await admin.auth.admin.updateUserById(uid, { ban_duration: "876000h" });
            if (banError) throw banError;
          }
          const { error: suspensionError } = await admin.from("profiles").update({ is_suspended: true }).eq("id", uid);
          if (suspensionError) throw suspensionError;
        },
        files: async () => {
          // Repeat batches to cover accounts with more objects than the API row limit.
          for (let batch = 0; batch < 100; batch++) {
            const { data: files, error: filesError } = await admin.rpc("deletion_owned_files", { _user_id: uid });
            if (filesError) throw filesError;
            if (!files?.length) return;
            const buckets = new Map<string, string[]>();
            for (const file of files) buckets.set(file.bucket_id, [...(buckets.get(file.bucket_id) ?? []), file.name]);
            for (const [bucket, paths] of buckets) {
              for (let i = 0; i < paths.length; i += 100) {
                const { error: removeError } = await admin.storage.from(bucket).remove(paths.slice(i, i + 100));
                if (removeError) throw removeError;
              }
            }
          }
          throw new Error("बहुत सारी फ़ाइलें हैं; दोबारा प्रक्रिया चलाएँ");
        },
        data: async () => { const { error: purgeError } = await admin.rpc("purge_student_data", { _user_id: uid }); if (purgeError) throw purgeError; },
        identity: async () => { const { error: deleteError } = await admin.auth.admin.deleteUser(uid); if (deleteError && deleteError.status !== 404) throw deleteError; },
        finish: async () => { const { error: finishError } = await admin.from("account_deletion_requests").delete().eq("id", request.id); if (finishError) throw finishError; },
      });
      return { ok: true };
    } catch {
      await admin.from("account_deletion_requests").update({ status: "failed", updated_at: new Date().toISOString() }).eq("id", request.id);
      throw new Error("हटाना पूरा नहीं हुआ। अकाउंट बंद है; अनुरोध दोबारा चलाएँ।");
    }
  });