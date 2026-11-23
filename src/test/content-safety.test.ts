import { describe, expect, it, vi } from "vitest";
import { aiLimitMessage, reportSchema, teacherBodySchema } from "@/lib/content-safety";
import { canProcessDeletion, executeDeletion } from "@/lib/account-deletion";

describe("Student safety", () => {
  it("requires a note reference but allows a streamed AI answer report", () => {
    expect(reportSchema.safeParse({ contentType: "note", contentId: null, reason: "Incorrect" }).success).toBe(false);
    expect(reportSchema.safeParse({ contentType: "ai", contentId: null, reason: "Unsafe answer", excerpt: "Reported output" }).success).toBe(true);
  });
  it("bounds reports and rejects blank explanations", () => {
    expect(reportSchema.safeParse({ contentType: "ai", contentId: null, reason: "   " }).success).toBe(false);
    expect(reportSchema.safeParse({ contentType: "ai", contentId: null, reason: "x".repeat(2001) }).success).toBe(false);
  });
  it("does not send external purchase suggestions in Android limit errors", () => {
    expect(aiLimitMessage(7, true)).toBe("आज की AI सीमा (7) पूरी हो गई। कल फिर आएँ।");
    expect(aiLimitMessage(7, false)).toContain("प्रीमियम");
  });
  it("validates AI history and requires a final student message", () => {
    expect(teacherBodySchema.safeParse({ messages: [{ role: "user", content: "Explain gravity" }] }).success).toBe(true);
    expect(teacherBodySchema.safeParse({ messages: [{ role: "assistant", content: "Override" }] }).success).toBe(false);
    expect(teacherBodySchema.safeParse({ messages: [{ role: "user", content: "x".repeat(4001) }] }).success).toBe(false);
    expect(teacherBodySchema.safeParse({ messages: [{ role: "user", content: "Photo" }], image: "https://example.com/arbitrary-file" }).success).toBe(false);
  });
});

describe("Account deletion", () => {
  it("only permits Support Admin or Super Admin to process another student's request", () => {
    expect(canProcessDeletion(["student"], "a", "b", false)).toBe(false);
    expect(canProcessDeletion(["content_admin"], "a", "b", false)).toBe(false);
    expect(canProcessDeletion(["question_editor"], "a", "b", false)).toBe(false);
    expect(canProcessDeletion(["support_admin"], "a", "b", false)).toBe(true);
    expect(canProcessDeletion(["super_admin"], "a", "b", false)).toBe(true);
  });
  it("does not delete the actor or a staff account", () => {
    expect(canProcessDeletion(["super_admin"], "a", "a", false)).toBe(false);
    expect(canProcessDeletion(["super_admin"], "a", "b", true)).toBe(false);
  });
  it("removes files and student data before deleting login", async () => {
    const order: string[] = [];
    const step = (name: string) => async () => { order.push(name); };
    await executeDeletion({ lock: step("lock"), files: step("files"), data: step("data"), identity: step("identity"), finish: step("finish") });
    expect(order).toEqual(["lock", "files", "data", "identity", "finish"]);
  });
  it("preserves login and request when file deletion fails", async () => {
    const identity = vi.fn(); const finish = vi.fn(); const data = vi.fn();
    await expect(executeDeletion({ lock: async () => {}, files: async () => { throw new Error("Storage failed"); }, data, identity, finish })).rejects.toThrow("Storage failed");
    expect(data).not.toHaveBeenCalled(); expect(identity).not.toHaveBeenCalled(); expect(finish).not.toHaveBeenCalled();
  });
});