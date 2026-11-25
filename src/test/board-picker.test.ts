import { describe, expect, it } from "vitest";
import { filterBoards } from "@/lib/board-picker";
const boards = [{ code: "CBSE", name_hi: "केंद्रीय बोर्ड", name_en: "Central board", region: "India" }, { code: "BSEB", name_hi: "बिहार बोर्ड", name_en: "Bihar board", region: "Bihar" }, { code: "ASSAM", name_hi: "असम", name_en: "Assam", region: "Assam" }];
describe("board selection", () => {
  it("finds Assam by state name", () => expect(filterBoards(boards, "assam", "all").map((b) => b.code)).toEqual(["ASSAM"]));
  it("finds CBSE by board code", () => expect(filterBoards(boards, "cbse", "all").map((b) => b.code)).toEqual(["CBSE"]));
  it("finds Hindi names", () => expect(filterBoards(boards, "बिहार", "all").map((b) => b.code)).toEqual(["BSEB"]));
  it("keeps state boards out of the national filter", () => expect(filterBoards(boards, "", "national").map((b) => b.code)).toEqual(["CBSE"]));
  it("keeps CBSE out of the state filter", () => expect(filterBoards(boards, "", "state").map((b) => b.code)).toEqual(["BSEB", "ASSAM"]));
});