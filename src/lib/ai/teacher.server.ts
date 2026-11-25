import { createClient } from "@supabase/supabase-js";
import { streamText, type ModelMessage } from "ai";
import type { Database } from "@/integrations/supabase/types";
import { createLovableAiGatewayProvider } from "./gateway.server";
import { teacherBodySchema, STUDENT_AI_SAFETY, aiLimitMessage } from "@/lib/content-safety";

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

export async function handleTeacher(request: Request, options: { mobile?: boolean } = {}) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return json(401, "लॉगिन ज़रूरी है");
  const sb = userClient(token);
  const { data: u } = await sb.auth.getUser(token);
  if (!u.user) return json(401, "लॉगिन ज़रूरी है");
  const uid = u.user.id;

  const raw = await request.json().catch(() => null);
  const parsed = teacherBodySchema.safeParse(raw);
  if (!parsed.success) return json(400, "गलत अनुरोध या संदेश बहुत लंबा है");
  const body = parsed.data;
  const last = body.messages.at(-1);
  if (!last) return json(400, "संदेश खाली है");
  if (body.conversationId) {
    const { data: conversation, error: conversationError } = await sb.from("ai_conversations").select("id").eq("id", body.conversationId).eq("user_id", uid).maybeSingle();
    if (conversationError || !conversation) return json(404, "बातचीत नहीं मिली");
  }

  const [{ data: settingsRow }, { data: profile }] = await Promise.all([
    sb.from("app_settings").select("value").eq("key", "ai").maybeSingle(),
    sb.from("profiles").select("board_code, class_level, stream, medium, is_suspended").eq("id", uid).single(),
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
  if ((count ?? 0) >= limit) return json(429, aiLimitMessage(limit, !!options.mobile));

  let chapterCtx = "";
  if (body.chapterId) {
    const { data: ch } = await sb.from("chapters").select("title_hi, overview, subjects!inner(name_hi,board_code)").eq("subjects.board_code", profile?.board_code ?? "BSEB").eq("id", body.chapterId).maybeSingle();
    if (!ch) return json(400, "यह अध्याय आपके चुने हुए बोर्ड का नहीं है");
    const { data: notes } = await sb.from("notes").select("title, body").eq("chapter_id", body.chapterId).eq("status", "published").limit(3);
    if (ch) chapterCtx = `\n\nवर्तमान अध्याय: ${ch.title_hi} (${(ch.subjects as { name_hi: string } | null)?.name_hi ?? ""}).\nसत्यापित सामग्री:\n${ch.overview ?? ""}\n${(notes ?? []).map((n) => `${n.title}: ${n.body}`).join("\n").slice(0, 6000)}`;
  }

  const base = settings.system_prompt || "आप बोर्ड परीक्षा की तैयारी के AI Teacher हैं। सरल हिंदी में चरण-दर-चरण समझाएँ। अनिश्चित हों तो साफ़ बताएँ।";
  const studentCtx = `\nछात्र: बोर्ड ${profile?.board_code ?? "BSEB"}, कक्षा ${profile?.class_level ?? "?"}${profile?.stream ? " " + profile.stream : ""}, माध्यम ${profile?.medium === "english" ? "English" : "हिंदी"}। गणित के लिए चरण-दर-चरण हल दें। Markdown में उत्तर दें। चुने गए बोर्ड को ही संदर्भ मानें; किसी दूसरे बोर्ड का पाठ्यक्रम, अंक-विभाजन या PYQ इस बोर्ड का न बताएं। सत्यापित स्रोत न हो तो बोर्ड-विशिष्ट दावे न करें।`;
  const evalCtx = body.mode === "evaluate"
    ? `\n\nकार्य: छात्र के हस्तलिखित/टाइप किए उत्तर का मूल्यांकन करें। यदि फ़ोटो/PDF है तो पहले उसका पाठ निकालें (यदि पढ़ने योग्य न हो तो '⚠️ फ़ोटो साफ़ नहीं है' लिखें); यदि टाइप किया उत्तर है तो वही उपयोग करें। फिर इन शीर्षकों में फ़ीडबैक दें: **निकाला गया उत्तर**, **अवधारणा की शुद्धता**, **छूटे मुख्य बिंदु**, **उत्तर की संरचना**, **भाषा की स्पष्टता**, **सूत्र/चित्र**, **सुधार के सुझाव**, **सुझाई गई उत्तर संरचना**, **ज़रूरी मुख्य बिंदु**, **आदर्श उदाहरण उत्तर** (अंकों के अनुसार छोटा/लंबा), **सांकेतिक अंक (x/कुल)**। अंत में लिखें: "यह AI द्वारा दिया गया सांकेतिक अंक है, आधिकारिक बोर्ड अंक नहीं।"\nप्रश्न: ${body.question ?? "(छात्र ने नहीं बताया)"}`
    : "";

  const explainCtx = body.explain === "board" ? "\n\nशैली: बोर्ड परीक्षा जैसा उत्तर — शीर्षक, बिंदुवार, अंक के अनुसार लंबाई, जहाँ ज़रूरी हो सूत्र/चित्र का उल्लेख।"
    : body.explain === "deep" ? "\n\nशैली: गहरी अवधारणा — मूल सिद्धांत, क्यों और कैसे, उदाहरण, आम गलतियाँ।"
    : body.explain === "simple" ? "\n\nशैली: बहुत सरल हिंदी, रोज़मर्रा का उदाहरण, छोटे वाक्य।" : "";
  const imageCtx = body.image && body.mode !== "evaluate" ? "\n\nफ़ोटो वाला प्रश्न: पहले **पहचाना गया प्रश्न** लिखें। यदि फ़ोटो धुंधली/अधूरी है या आप पाठ पर आश्वस्त नहीं हैं, तो सबसे ऊपर '⚠️ फ़ोटो साफ़ नहीं है' लिखें और बताएँ कौन सा भाग अस्पष्ट है। फिर: **विषय/टॉपिक (अनुमान)**, **सरल व्याख्या**, **चरण-दर-चरण हल**, **यह उत्तर सही क्यों है**, **मिलता-जुलता अभ्यास प्रश्न** (उत्तर छुपाकर अंत में), **छोटा रिवीजन नोट**।" : "";
  let mentorCtx = "";
  if (body.mode === "mentor") {
    let subjects = sb.from("subjects").select("id").eq("board_code", profile?.board_code ?? "BSEB").eq("class_level", profile?.class_level ?? 10).eq("is_active", true);
    subjects = profile?.class_level === 12 ? subjects.eq("stream", profile.stream ?? "science") : subjects.is("stream", null);
    const { data: boardSubjects } = await subjects;
    const ids = boardSubjects?.length ? boardSubjects.map((s) => s.id) : ["00000000-0000-0000-0000-000000000000"];
    const [rd, mast, mis, tests, chs] = await Promise.all([
      sb.rpc("readiness", {}),
      sb.rpc("chapter_mastery", {}),
      sb.from("mistakes").select("error_type, wrong_count, chapter_id").eq("user_id", uid).eq("resolved", false).in("subject_id", ids).limit(200),
      sb.from("test_attempts").select("score,total,correct,incorrect,submitted_at,tests!inner(title,board_code)").eq("tests.board_code", profile?.board_code ?? "BSEB").eq("user_id", uid).not("submitted_at", "is", null).order("submitted_at", { ascending: false }).limit(5),
      sb.from("chapters").select("id,title_hi,subjects(name_hi)").in("subject_id", ids).eq("status", "published").limit(500),
    ]);
    const name = new Map((chs.data ?? []).map((c) => [c.id, `${c.title_hi} (${(c.subjects as { name_hi: string } | null)?.name_hi ?? ""})`]));
    const types: Record<string, number> = {}; const misCh: Record<string, number> = {};
    for (const m of mis.data ?? []) { types[m.error_type ?? "unlabelled"] = (types[m.error_type ?? "unlabelled"] ?? 0) + 1; if (m.chapter_id) misCh[m.chapter_id] = (misCh[m.chapter_id] ?? 0) + m.wrong_count; }
    const data = {
      readiness: rd.data,
      chapter_mastery: (mast.data ?? []).map((m) => ({ chapter: name.get(m.chapter_id) ?? m.chapter_id, answered: m.answered, correct: m.correct, mastery: m.mastery })),
      open_mistakes_by_type: types,
      mistakes_by_chapter: Object.entries(misCh).map(([k, v]) => ({ chapter: name.get(k) ?? k, wrong: v })).sort((a, b) => b.wrong - a.wrong).slice(0, 8),
      recent_tests: (tests.data ?? []).map((t) => ({ test: (t.tests as { title: string } | null)?.title, score: t.score, total: t.total, correct: t.correct, incorrect: t.incorrect, date: t.submitted_at })),
      unstudied_chapters: (chs.data ?? []).filter((c) => !(mast.data ?? []).some((m) => m.chapter_id === c.id)).slice(0, 10).map((c) => name.get(c.id)),
      today: new Date().toISOString().slice(0, 10),
    };
    mentorCtx = `\n\nआप छात्र के व्यक्तिगत Exam Mentor हैं। नीचे केवल असली डेटा है (JSON)। इसके बाहर कोई प्रदर्शन आँकड़ा मत बनाइए; जहाँ डेटा कम है वहाँ साफ़ कहें "अभी पर्याप्त डेटा नहीं"। mastery null का मतलब 5 से कम प्रश्न हल हुए।\nउत्तर इन शीर्षकों में दें: **आज की स्थिति** (2-3 पंक्ति), **कमज़ोर अवधारणाएँ**, **आज का प्लान** (समय के साथ 3-5 ठोस कार्य, जैसे "X अध्याय के 15 MCQ"), **अगला अध्याय**, **रिवीजन**, **प्रेरणा** (यथार्थवादी, कोई अंक गारंटी नहीं)।\nDATA: ${JSON.stringify(data).slice(0, 8000)}`;
  }

  const history: ModelMessage[] = body.messages.slice(-12, -1).map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }) as ModelMessage);
  const lastMsg: ModelMessage = body.image
    ? { role: "user", content: [{ type: "text", text: last.content }, body.image.startsWith("data:application/pdf") ? { type: "file", data: body.image, mediaType: "application/pdf" } : { type: "image", image: body.image }] }
    : { role: "user", content: last.content };

  // conversation
  let convId = body.conversationId ?? null;
  if (body.mode !== "evaluate" && body.mode !== "mentor") {
    if (!convId) {
      const { data: c, error } = await sb.from("ai_conversations").insert({ user_id: uid, title: last.content.slice(0, 60), chapter_id: body.chapterId ?? null }).select("id").single();
      if (error) return json(500, "बातचीत शुरू नहीं हुई");
      convId = c.id;
    }
    await sb.from("ai_messages").insert({ conversation_id: convId, user_id: uid, role: "user", content: last.content + (body.image ? "\n\n[📷 फ़ोटो संलग्न]" : "") });
  }

  const model = settings.model || "google/gemini-3-flash-preview";
  const provider = createLovableAiGatewayProvider(process.env["LOVABLE_API_KEY"]!, undefined, { baseURL: "https://ai.gateway.lovable.dev/v1" });
  const feature = body.mode === "mentor" ? "mentor" : body.mode === "evaluate" ? "answer_evaluation" : body.image ? "ai_teacher_image" : "ai_teacher";

  const result = streamText({
    model: provider(model),
    system: base + studentCtx + chapterCtx + evalCtx + explainCtx + imageCtx + mentorCtx + "\n\n" + STUDENT_AI_SAFETY,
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
