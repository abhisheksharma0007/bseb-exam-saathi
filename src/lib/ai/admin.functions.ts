import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const testAiConfig = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { model: string; prompt: string }) => ({ model: String(d.model).slice(0, 100), prompt: String(d.prompt).slice(0, 500) }))
  .handler(async ({ data, context }) => {
    const { data: ok } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "super_admin" });
    if (!ok) throw new Error("केवल Super Admin");
    const { streamText } = await import("ai");
    const { createLovableAiGatewayProvider } = await import("./gateway.server");
    const provider = createLovableAiGatewayProvider(process.env["LOVABLE_API_KEY"]!, undefined, { baseURL: "https://ai.gateway.lovable.dev/v1" });
    const started = Date.now();
    try {
      const r = streamText({ model: provider(data.model), prompt: data.prompt });
      const text = await r.text;
      return { ok: true, text: text.slice(0, 1500), ms: Date.now() - started };
    } catch (e) {
      return { ok: false, text: String((e as Error).message ?? e).slice(0, 500), ms: Date.now() - started };
    }
  });
