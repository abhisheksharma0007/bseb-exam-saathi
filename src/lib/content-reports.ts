import { supabase } from "@/integrations/supabase/client";
import { reportSchema } from "./content-safety";

export async function submitContentReport(input: unknown) {
  const parsed = reportSchema.parse(input);
  const { data, error: sessionError } = await supabase.auth.getSession();
  if (sessionError || !data.session?.user) throw new Error("रिपोर्ट भेजने के लिए लॉगिन करें");
  const userId = data.session.user.id;
  if (parsed.contentType === "question") {
    if (!parsed.contentId) throw new Error("प्रश्न चुनें");
    const { error } = await supabase.from("question_reports").insert({ user_id: userId, question_id: parsed.contentId, reason: parsed.reason });
    if (error) throw new Error("रिपोर्ट नहीं भेजी गई। फिर कोशिश करें।");
    return;
  }
  const { error } = await supabase.from("content_reports").insert({
    user_id: userId, content_type: parsed.contentType, content_id: parsed.contentId,
    excerpt: parsed.excerpt, reason: parsed.reason,
  });
  if (error) throw new Error("रिपोर्ट नहीं भेजी गई। फिर कोशिश करें।");
}