import { createClient } from "@supabase/supabase-js";
import { streamText, type ModelMessage } from "ai";
import type { Database } from "@/integrations/supabase/types";
import { createLovableAiGatewayProvider } from "./gateway.server";

type Body = {
  mode?: "chat" | "evaluate";
  conversationId?: string | null;
  chapterId?: string | null;
  messages: { role: "user" | "assistant"; content: string }[];
  image?: string | null;
  question?: string | null;
};

const json = (status: number, error: string) => new Response(JSON.stringify({ error }), { status, headers: { "content-type": "application/json" } });

function userClient(token: string) {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      headers: { Authorization: `Bearer ${token}` },
      fetch: (input, init) => { const h = new Headers(init?.headers); h.set("apikey", key); return fetch(input, { ...init, headers: h }); },
    },
  });
}

export async function handleTeacher(request: Request) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return json(401, "लॉगिन ज़रूरी है");
  const sb = userClient(token);
  const { data: u } = await sb.auth.getUser(token);
  if (!u.user) return json(401, "लॉगिन ज़रूरी है");
  const uid = u.user.id;

  let body: Body;
  try { body = await request.json(); } catch { return json(400, "गलत अनुरोध"); }
  if (!Array.isArray(body.messages) || body.messages.length === 0) return json(400, "संदेश खाली है");
  const last = body.messages[body.messages.length - 1];
  if (last.role !== "user" || typeof last.content !== "string" || last.content.length > 4000) return json(400, "संदेश बहुत लंबा है");

  const [{ data: settingsRow }, { data: profile }] = await Promise.all([
    sb.from("app_settings").select("value").eq("key", "ai").maybeSingle(),
    sb.from("profiles").select("class_level, stream, medium, is_suspended").eq("id", uid).single(),
  ]);
  const settings = (settingsRow?.value ?? {}) as { enabled?: boolean; model?: string; system_prompt?: string; max_image_mb?: number };
  if (settings.enabled === false) return json(503, "AI Teacher अभी बंद है");
  if (profile?.is_suspended) return json(403, "अकाउंट निलंबित है");
  if (body.image && body.image.length > (settings.max_image_mb ?? 5) * 1.4e6) return json(400, "फ़ोटो बहुत बड़ी है");

  // daily limit from plan
  const { data: sub } = await sb.from("subscriptions").select("plans(daily_ai_limit)").eq("user_id", uid).eq("status", "active").gt("ends_at", new Date().toISOString()).maybeSingle();
  const { data: free } = await sb.from("plans").select("daily_ai_limit").eq("code", "free").maybeSingle();
  const limit = (sub?.plans as { daily_ai_limit: number } | null)?.daily_ai_limit ?? free?.daily_ai_limit ?? 10;
  const since = new Date(); since.setUTCHours(0, 0, 0, 0);
  const { count } = await sb.from("ai_usage_logs").select("id", { count: "exact", head: true }).eq("user_id", uid).eq("status", "ok").gte("created_at", since.toISOString());
  if ((count ?? 0) >= limit) return json(429, `आज की AI सीमा (${limit}) पूरी हो गई। कल फिर आएँ या प्रीमियम लें।`);

  let chapterCtx = "";
  if (body.chapterId) {
    const { data: ch } = await sb.from("chapters").select("title_hi, overview, subjects(name_hi)").eq("id", body.chapterId).maybeSingle();
    const { data: notes } = await sb.from("notes").select("title, body").eq("chapter_id", body.chapterId).limit(3);
    if (ch) chapterCtx = `\n\nवर्तमान अध्याय: ${ch.title_hi} (${(ch.subjects as { name_hi: string } | null)?.name_hi ?? ""}).\nसत्यापित सामग्री:\n${ch.overview ?? ""}\n${(notes ?? []).map((n) => `${n.title}: ${n.body}`).join("\n").slice(0, 6000)}`;
  }

  const base = settings.system_prompt || "आप Bihar Board AI Teacher हैं। सरल हिंदी में चरण-दर-चरण समझाएँ। अनिश्चित हों तो साफ़ बताएँ।";
  const studentCtx = `\nछात्र: कक्षा ${profile?.class_level ?? "?"}${profile?.stream ? " " + profile.stream : ""}, माध्यम ${profile?.medium === "english" ? "English" : "हिंदी"}। गणित के लिए चरण-दर-चरण हल दें। Markdown में उत्तर दें।`;
  const evalCtx = body.mode === "evaluate"
    ? `\n\nकार्य: छात्र के हस्तलिखित/टाइप किए उत्तर का मूल्यांकन करें। पहले फ़ोटो से उत्तर का पाठ निकालें (यदि पढ़ने योग्य न हो तो बताएँ)। फिर इन शीर्षकों में फ़ीडबैक दें: **निकाला गया उत्तर**, **अवधारणा की शुद्धता**, **छूटे मुख्य बिंदु**, **उत्तर की संरचना**, **भाषा की स्पष्टता**, **सूत्र/चित्र**, **सुधार के सुझाव**, **सांकेतिक अंक (x/कुल)**। अंत में लिखें: "यह AI द्वारा दिया गया सांकेतिक अंक है, आधिकारिक बोर्ड अंक नहीं।"\nप्रश्न: ${body.question ?? "(छात्र ने नहीं बताया)"}`
    : "";

  const history: ModelMessage[] = body.messages.slice(-12, -1).map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }) as ModelMessage);
  const lastMsg: ModelMessage = body.image
    ? { role: "user", content: [{ type: "text", text: last.content }, body.image.startsWith("data:application/pdf") ? { type: "file", data: body.image, mediaType: "application/pdf" } : { type: "image", image: body.image }] }
    : { role: "user", content: last.content };

  // conversation
  let convId = body.conversationId ?? null;
  if (body.mode !== "evaluate") {
    if (!convId) {
      const { data: c, error } = await sb.from("ai_conversations").insert({ user_id: uid, title: last.content.slice(0, 60), chapter_id: body.chapterId ?? null }).select("id").single();
      if (error) return json(500, "बातचीत शुरू नहीं हुई");
      convId = c.id;
    }
    await sb.from("ai_messages").insert({ conversation_id: convId, user_id: uid, role: "user", content: last.content + (body.image ? "\n\n[📷 फ़ोटो संलग्न]" : "") });
  }

  const model = settings.model || "google/gemini-3-flash-preview";
  const provider = createLovableAiGatewayProvider(process.env["LOVABLE_API_KEY"]!, undefined, { baseURL: "https://ai.gateway.lovable.dev/v1" });
  const feature = body.mode === "evaluate" ? "answer_evaluation" : body.image ? "ai_teacher_image" : "ai_teacher";

  const result = streamText({
    model: provider(model),
    system: base + studentCtx + chapterCtx + evalCtx,
    messages: [...history, lastMsg],
    abortSignal: request.signal,
    onFinish: async ({ text, usage }) => {
      await sb.from("ai_usage_logs").insert({ user_id: uid, feature, model, input_tokens: usage.inputTokens ?? null, output_tokens: usage.outputTokens ?? null, status: "ok" });
      if (convId) {
        await sb.from("ai_messages").insert({ conversation_id: convId, user_id: uid, role: "assistant", content: text });
        await sb.from("ai_conversations").update({ updated_at: new Date().toISOString() }).eq("id", convId);
      }
    },
    onError: async ({ error }) => {
      await sb.from("ai_usage_logs").insert({ user_id: uid, feature, model, status: "error", error: String((error as Error)?.message ?? error).slice(0, 500) });
    },
  });
  return result.toTextStreamResponse({ headers: { "x-conversation-id": convId ?? "" } });
}
