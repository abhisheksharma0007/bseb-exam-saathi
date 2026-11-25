export type BoardChoice = { code: string; name_hi: string; name_en: string; region: string };
export const NATIONAL_BOARDS = new Set(["CBSE", "CISCE", "NIOS"]);
export function filterBoards<T extends BoardChoice>(boards: T[], search: string, group: string) {
  const query = search.trim().toLocaleLowerCase();
  return boards.filter((b) => (group === "all" || (group === "national" ? NATIONAL_BOARDS.has(b.code) : !NATIONAL_BOARDS.has(b.code)))
    && `${b.code} ${b.name_hi} ${b.name_en} ${b.region}`.toLocaleLowerCase().includes(query));
}