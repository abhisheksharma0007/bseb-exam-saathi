import { describe, expect, it, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { academicPrefsError, academicScope } from "@/lib/academics";

const prefs = { board_code: "CBSE", class_level: "12", stream: "science", medium: "english", session_label: "2026-27" };

describe("multi-board student selections", () => {
  it("accepts CBSE Class 12 Science with English medium", () => {
    expect(academicPrefsError(prefs)).toBeNull();
    expect(academicScope({ board_code: "CBSE", class_level: 12, stream: "science" })).toEqual({ board: "CBSE", classLevel: 12, stream: "science" });
  });
  it("keeps BSEB and CBSE scopes separate", () => {
    expect(academicScope({ board_code: "BSEB", class_level: 10 }).board).toBe("BSEB");
    expect(academicScope({ board_code: "CBSE", class_level: 10 }).board).toBe("CBSE");
  });
  it("allows only Classes 10 and 12", () => {
    expect(academicPrefsError({ ...prefs, class_level: "11" })).not.toBeNull();
    expect(academicPrefsError({ ...prefs, class_level: "10", stream: "" })).toBeNull();
  });
  it("requires a board selection", () => {
    expect(academicPrefsError({ ...prefs, board_code: "" })).not.toBeNull();
  });
  it("requires a valid Class 12 stream", () => {
    expect(academicPrefsError({ ...prefs, stream: "" })).not.toBeNull();
    expect(academicPrefsError({ ...prefs, stream: "arts" })).toBeNull();
    expect(academicPrefsError({ ...prefs, stream: "commerce" })).toBeNull();
  });
});