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
import subScience from "@/assets/icons/sub-science.webp";
import subSocial from "@/assets/icons/sub-social.webp";
import subHindi from "@/assets/icons/sub-hindi.webp";
import subEnglish from "@/assets/icons/sub-english.webp";
import subSanskrit from "@/assets/icons/sub-sanskrit.webp";

const SUBJECT_RULES: [RegExp, string, string][] = [
  [/math|गणित/i, subMath, "tile-blue"],
  [/social|history|geograph|political|civics|economics|सामाजिक|इतिहास|भूगोल/i, subSocial, "tile-green"],
  [/science|physics|chemistry|biology|विज्ञान|भौतिक|रसायन|जीव/i, subScience, "tile-orange"],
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
