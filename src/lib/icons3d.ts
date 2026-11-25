import study from "@/assets/icons/study.webp";
import mcq from "@/assets/icons/mcq.webp";
import pyq from "@/assets/icons/pyq.webp";
import vvi from "@/assets/icons/vvi.webp";
import mock from "@/assets/icons/mock.webp";
import ai from "@/assets/icons/ai.webp";
import paper from "@/assets/icons/paper.webp";
import progress from "@/assets/icons/progress.webp";
import home from "@/assets/icons/nav-home.webp";
import mentor from "@/assets/icons/nav-mentor.webp";
import profileIcon from "@/assets/icons/nav-profile.webp";

export const ICONS3D = { study, mcq, pyq, vvi, mock, ai, paper, progress, home, mentor, profile: profileIcon } as const;
export type Icon3DName = keyof typeof ICONS3D;

import subMath from "@/assets/icons/sub-math.webp";
import subSocial from "@/assets/icons/sub-social.webp";
import subHindi from "@/assets/icons/sub-hindi.webp";
import subEnglish from "@/assets/icons/sub-english.webp";
import subSanskrit from "@/assets/icons/sub-sanskrit.webp";
import physics from "@/assets/icons/subject-physics.webp.asset.json";
import chemistry from "@/assets/icons/subject-chemistry.webp.asset.json";
import biology from "@/assets/icons/subject-biology.webp.asset.json";
import computer from "@/assets/icons/subject-computer.webp.asset.json";
import accountancy from "@/assets/icons/subject-accountancy.webp.asset.json";
import business from "@/assets/icons/subject-business.webp.asset.json";
import economics from "@/assets/icons/subject-economics.webp.asset.json";
import entrepreneurship from "@/assets/icons/subject-entrepreneurship.webp.asset.json";
import history from "@/assets/icons/subject-history.webp.asset.json";
import geography from "@/assets/icons/subject-geography.webp.asset.json";
import politics from "@/assets/icons/subject-politics.webp.asset.json";
import psychology from "@/assets/icons/subject-psychology.webp.asset.json";
import sociology from "@/assets/icons/subject-sociology.webp.asset.json";
import sports from "@/assets/icons/subject-sports.webp.asset.json";
import appliedMath from "@/assets/icons/subject-applied-math.webp.asset.json";
import generalScience from "@/assets/icons/subject-general-science.webp.asset.json";

const SUBJECT_RULES: [RegExp, string, string][] = [
  [/applied math|अनुप्रयुक्त/i, appliedMath.url, "tile-teal"],
  [/physical education|शारीरिक शिक्षा/i, sports.url, "tile-orange"],
  [/computer|informatics|कंप्यूटर|कम्प्यूटर/i, computer.url, "tile-teal"],
  [/physics|भौतिक/i, physics.url, "tile-blue"],
  [/chemistry|रसायन/i, chemistry.url, "tile-rose"],
  [/biology|biotech|जीव/i, biology.url, "tile-green"],
  [/account|लेखा/i, accountancy.url, "tile-blue"],
  [/business|व्यवसाय/i, business.url, "tile-teal"],
  [/economics|अर्थशास्त्र/i, economics.url, "tile-orange"],
  [/entrepreneur|उद्यम/i, entrepreneurship.url, "tile-rose"],
  [/history|इतिहास/i, history.url, "tile-orange"],
  [/geograph|भूगोल/i, geography.url, "tile-green"],
  [/political|civics|राजनीति/i, politics.url, "tile-blue"],
  [/psychology|मनोविज्ञान/i, psychology.url, "tile-rose"],
  [/sociology|समाजशास्त्र/i, sociology.url, "tile-sky"],
  [/math|गणित/i, subMath, "tile-blue"],
  [/social|सामाजिक/i, subSocial, "tile-green"],
  [/science|विज्ञान/i, generalScience.url, "tile-orange"],
  [/english|अंग्रेज/i, subEnglish, "tile-rose"],
  [/sanskrit|urdu|संस्कृत|उर्दू/i, subSanskrit, "tile-sky"],
  [/hindi|हिंदी|हिन्दी/i, subHindi, "tile-violet"],
];

/** Picks a colourful 3D illustration + tile tint for a subject by its name. */
export function subjectIcon(nameEn?: string | null, nameHi?: string | null): { src: string; tile: string } {
  const n = `${nameEn ?? ""} ${nameHi ?? ""}`;
  const hit = SUBJECT_RULES.find(([re]) => re.test(n));
  return hit ? { src: hit[1], tile: hit[2] } : { src: study, tile: "tile-teal" };
}
