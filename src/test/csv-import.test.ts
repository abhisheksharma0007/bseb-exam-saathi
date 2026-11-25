import { describe, expect, it } from "vitest";
import { parseCsv, validateRow, type ImportRow } from "@/lib/csv";

const subjects = [{ id: "s1", class_level: 10, stream: null, name_en: "Mathematics" }];
const base = { class_level: "10", stream: "", subject_en: "Mathematics", chapter_title_hi: "", qtype: "mcq", question_text: "2+2?", option_a: "3", option_b: "4", option_c: "5", option_d: "6", correct: "B", explanation: "", model_answer: "", difficulty: "easy", medium: "hindi", marks: "1", source_type: "practice", source_reference: "", year: "", is_vvi: "" } as ImportRow;

describe("question import validation", () => {
  it("parses quoted csv cells", () => { expect(parseCsv('a,"b,c"\n1,"x ""y"""')).toEqual([["a", "b,c"], ["1", 'x "y"']]); });
  it("accepts a valid mcq row", () => { expect(validateRow(base, subjects, []).errors).toEqual([]); });
  it("rejects a correct answer outside A-D", () => { expect(validateRow({ ...base, correct: "E" }, subjects, []).errors.length).toBe(1); });
  it("requires source and year for official PYQ", () => { expect(validateRow({ ...base, source_type: "official_pyq" }, subjects, []).errors).toContain("आधिकारिक प्रश्न के लिए स्रोत और वर्ष ज़रूरी"); });
  it("rejects unknown subject", () => { expect(validateRow({ ...base, subject_en: "Physics" }, subjects, []).errors[0]).toMatch(/Physics/); });
  it("resolves identical subject names only within the selected board", () => {
    const pool = [{ ...subjects[0], id: "bseb-math", class_level: 10, stream: null, name_en: "Mathematics", board_code: "BSEB" }, { id: "cbse-math", class_level: 10, stream: null, name_en: "Mathematics", board_code: "CBSE" }];
    expect(validateRow(base, pool, [], "CBSE").subject_id).toBe("cbse-math");
    expect(validateRow(base, pool, [], "BSEB").subject_id).toBe("bseb-math");
    expect(validateRow(base, pool, [], "NIOS").subject_id).toBeUndefined();
  });
});
