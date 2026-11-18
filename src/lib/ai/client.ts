import { supabase } from "@/integrations/supabase/client";

export async function streamTeacher(body: Record<string, unknown>, onText: (t: string) => void, signal?: AbortSignal) {
  const { data } = await supabase.auth.getSession();
  const res = await fetch("/api/ai-teacher", {
    method: "POST", signal,
    headers: { "content-type": "application/json", authorization: `Bearer ${data.session?.access_token ?? ""}` },
    body: JSON.stringify(body),
  });
  if (!res.ok || !res.body) {
    const j = await res.json().catch(() => ({ error: "AI से जवाब नहीं मिला" }));
    throw new Error(j.error ?? "AI से जवाब नहीं मिला");
  }
  const convId = res.headers.get("x-conversation-id") || null;
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let full = "";
  for (;;) { const { done, value } = await reader.read(); if (done) break; full += dec.decode(value, { stream: true }); onText(full); }
  if (!full.trim()) throw new Error("AI ने कोई उत्तर नहीं दिया");
  return { convId, text: full };
}

export async function fileToDataUrl(f: File, maxDim = 1600): Promise<string> {
  if (f.type === "application/pdf") return await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result as string); fr.readAsDataURL(f); });
  const img = await createImageBitmap(f);
  const s = Math.min(1, maxDim / Math.max(img.width, img.height));
  const c = document.createElement("canvas"); c.width = img.width * s; c.height = img.height * s;
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.82);
}
