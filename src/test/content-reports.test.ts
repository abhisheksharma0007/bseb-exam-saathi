import { beforeEach, describe, expect, it, vi } from "vitest";
import { submitContentReport } from "@/lib/content-reports";
const mock = vi.hoisted(() => ({ from: vi.fn(), insert: vi.fn(), getSession: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: mock.from, auth: { getSession: mock.getSession } } }));
describe("Content report submission", () => {
  beforeEach(() => {
    vi.resetAllMocks(); mock.getSession.mockResolvedValue({ data: { session: { user: { id: "student-id" } } }, error: null });
    mock.from.mockReturnValue({ insert: mock.insert }); mock.insert.mockResolvedValue({ error: null });
  });
  it("uses the signed-in student identity rather than accepting a reporter id", async () => {
    await submitContentReport({ contentType: "ai", contentId: null, reason: "Unsafe content", excerpt: "Answer", userId: "victim" });
    expect(mock.insert).toHaveBeenCalledWith({ content_type: "ai", content_id: null, excerpt: "Answer", reason: "Unsafe content", user_id: "student-id" });
  });
  it("retains question reports in the existing moderation workflow", async () => {
    await submitContentReport({ contentType: "question", contentId: "11111111-1111-4111-8111-111111111111", reason: "Incorrect answer" });
    expect(mock.from).toHaveBeenCalledWith("question_reports");
  });
  it("rejects server failures instead of reporting success", async () => {
    mock.insert.mockResolvedValue({ error: { message: "denied" } });
    await expect(submitContentReport({ contentType: "ai", contentId: null, reason: "Unsafe content" })).rejects.toThrow("रिपोर्ट नहीं भेजी गई");
  });
  it("cannot submit while signed out", async () => {
    mock.getSession.mockResolvedValue({ data: { session: null }, error: null });
    await expect(submitContentReport({ contentType: "ai", contentId: null, reason: "Unsafe content" })).rejects.toThrow("लॉगिन");
    expect(mock.insert).not.toHaveBeenCalled();
  });
});