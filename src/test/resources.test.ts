import { describe, expect, it } from "vitest";
import { filterResources, resourceError, selectedScopeIds, type Resource } from "@/lib/resources";

const row: Resource = { id: "p", board_code: "CBSE", class_level: 12, subject_name: "Physics", title: "Physics sample", kind: "sample", session_label: "2026-27", medium: "publisher", url: "https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Physics-SQP.pdf", source_url: "https://cbseacademic.nic.in/SQP_CLASSXII_2026-27.html", publisher: "CBSE", is_official: true, verified_on: "2026-11-25", status: "published", created_at: "", updated_at: "" };
const scope = { board: "CBSE", classLevel: 12, subjects: ["Physics", "Chemistry"] };
describe("board-separated resources", () => {
  it("never mixes BSEB resources into CBSE", () => expect(filterResources([row, { ...row, id: "b", board_code: "BSEB" }], scope).map((r) => r.id)).toEqual(["p"]));
  it("keeps Class 10 separate from Class 12", () => expect(filterResources([{ ...row, class_level: 10 }], scope)).toEqual([]));
  it("excludes subjects outside the student's stream", () => expect(filterResources([{ ...row, subject_name: "Accountancy" }], scope)).toEqual([]));
  it("does not relabel an older paper as the selected session", () => expect(filterResources([{ ...row, session_label: "2025-26" }], scope, { session: "2026-27" })).toEqual([]));
  it("shows class-wide source archives alongside a selected subject", () => expect(filterResources([{ ...row, subject_name: null, session_label: null }], scope, { subject: "Physics", session: "2026-27" })).toHaveLength(1));
  it("keeps drafts out of student resources", () => expect(filterResources([{ ...row, status: "draft" }], scope)).toEqual([]));
  it("rejects stale out-of-board question selections", () => expect(selectedScopeIds(["cbse"], "bseb")).toEqual([]));
  it("requires a verified source before calling shared notes official", () => expect(resourceError({ ...row, source_url: "https://www.youtube.com/creator", is_official: true }, ["Physics"])).not.toBeNull());
  it("permits attributed shared notes without claiming official status", () => expect(resourceError({ ...row, source_url: "https://www.youtube.com/creator", is_official: false, verified_on: null }, ["Physics"])).toBeNull());
  it("rejects executable links", () => expect(resourceError({ ...row, url: "javascript:alert(1)" }, ["Physics"])).not.toBeNull());
});