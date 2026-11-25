import { beforeAll, describe, expect, it } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

// Run only with a minted disposable student session. Never use an owner/admin session.
const url = process.env["CBSE_TEST_URL"];
const key = process.env["CBSE_TEST_KEY"];
const token = process.env["CBSE_TEST_TOKEN"];
let client: SupabaseClient<Database> | undefined;
describe.skipIf(!url || !key || !token)("live multi-board student access", () => {
  beforeAll(async () => {
    if (!url || !key || !token) throw new Error("Disposable verification session required");
    client = createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { headers: { Authorization: `Bearer ${token}` } } });
    const { data, error } = await client.auth.getUser(token);
    if (error || !data.user?.email?.startsWith("agent-test+")) throw new Error("Use only a disposable student");
    const profile = await client.from("profiles").select("board_code,class_level,stream").eq("id", data.user.id).single();
    expect(profile.data).toEqual({ board_code: "CBSE", class_level: 12, stream: "science" });
    const roles = await client.from("user_roles").select("role").eq("user_id", data.user.id);
    expect(roles.data?.some((r) => r.role !== "student")).toBe(false);
  });
  it("denies direct adaptive requests for a BSEB subject even when published BSEB MCQs exist", async () => {
    if (!client) throw new Error("Missing student session");
    const subjects = await client.from("subjects").select("id").eq("board_code", "BSEB").eq("class_level", 10);
    expect(subjects.error).toBeNull();
    const ids = (subjects.data ?? []).map((s) => s.id);
    const baseline = await client.from("questions").select("id,subject_id").in("subject_id", ids).eq("status", "published").is("deleted_at", null).eq("qtype", "mcq");
    expect(baseline.error).toBeNull();
    expect(baseline.data?.length).toBeGreaterThan(0);
    const result = await client.rpc("adaptive_questions", { _subject_ids: ids, _n: 10 });
    expect(result.error).toBeNull();
    expect(result.data).toEqual([]);
  });
  it("ordinary students cannot publish source materials", async () => {
    if (!client) throw new Error("Missing student session");
    const result = await client.from("academic_resources").insert({ board_code: "CBSE", class_level: 12, title: "Unauthorized verification", kind: "notes", url: `https://cbseacademic.nic.in/curriculum_2027.html#deny-${crypto.randomUUID()}`, source_url: "https://cbseacademic.nic.in/curriculum_2027.html", publisher: "Verification", status: "published" });
    expect(result.error?.code).toBe("42501");
  });
  it("ordinary students cannot read archived resources", async () => {
    if (!client) throw new Error("Missing student session");
    const result = await client.from("academic_resources").select("id").eq("status", "archived");
    expect(result.error).toBeNull();
    expect(result.data).toEqual([]);
  });
});