import study from "@/assets/icons/study.webp";
import mcq from "@/assets/icons/mcq.webp";
import pyq from "@/assets/icons/pyq.webp";
import vvi from "@/assets/icons/vvi.webp";
import mock from "@/assets/icons/mock.webp";
import ai from "@/assets/icons/ai.webp";
import paper from "@/assets/icons/paper.webp";
import progress from "@/assets/icons/progress.webp";

export const ICONS3D = { study, mcq, pyq, vvi, mock, ai, paper, progress } as const;
export type Icon3DName = keyof typeof ICONS3D;
