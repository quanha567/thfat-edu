import { type ComponentType } from "react";

import { type THolidayThemeId } from "../../types/holiday.types";
import { ExamFooter } from "../footers/exam-footer";
import { NationalDayFooter } from "../footers/national-day-footer";
import { NoelFooter } from "../footers/noel-footer";
import { ReunificationFooter } from "../footers/reunification-footer";
import { TeachersFooter } from "../footers/teachers-footer";
import { TetFooter } from "../footers/tet-footer";
import { ExamScene } from "../scenes/exam-scene";
import { NationalDayScene } from "../scenes/national-day-scene";
import { NoelScene } from "../scenes/noel-scene";
import { ReunificationScene } from "../scenes/reunification-scene";
import { type TScene } from "../scenes/scene.types";
import { TeachersScene } from "../scenes/teachers-scene";
import { TetScene } from "../scenes/tet-scene";
import { ExamMotif } from "./exam-art";
import { NationalMotif } from "./national-art";
import { NoelMotif } from "./noel-art-motif";
import { TeachersMotif } from "./teachers-art";
import { TetBlossom } from "./tet-art";

type TThemeArt = {
  Scene: TScene;
  Footer: ComponentType;
  /** Hoạ tiết nhỏ, tô theo `currentColor`. */
  Motif: ComponentType<{ className?: string }>;
  motifColors: [string, string];
  particle: string;
};

const PETAL_SHAPE = "h-3 w-2 rounded-full";

const CONFETTI_SHAPE = "h-2.5 w-1.5 rounded-xs";

export const THEME_ART: Record<THolidayThemeId, TThemeArt> = {
  tet: {
    Scene: TetScene,
    Footer: TetFooter,
    Motif: TetBlossom,
    motifColors: ["text-tet-yellow", "text-tet-pink"],
    particle: PETAL_SHAPE,
  },
  reunification: {
    Scene: ReunificationScene,
    Footer: ReunificationFooter,
    Motif: NationalMotif,
    motifColors: ["text-tet-yellow", "text-tet-red"],
    particle: CONFETTI_SHAPE,
  },
  "national-day": {
    Scene: NationalDayScene,
    Footer: NationalDayFooter,
    Motif: NationalMotif,
    motifColors: ["text-tet-yellow", "text-tet-red"],
    particle: CONFETTI_SHAPE,
  },
  "teachers-day": {
    Scene: TeachersScene,
    Footer: TeachersFooter,
    Motif: TeachersMotif,
    motifColors: ["text-tet-yellow", "text-tet-pink"],
    particle: PETAL_SHAPE,
  },
  "exam-season": {
    Scene: ExamScene,
    Footer: ExamFooter,
    Motif: ExamMotif,
    motifColors: ["text-tet-red", "text-tet-red-strong"],
    particle: PETAL_SHAPE,
  },
  noel: {
    Scene: NoelScene,
    Footer: NoelFooter,
    Motif: NoelMotif,
    motifColors: ["text-holiday-leaf", "text-tet-red"],
    particle: "size-2 rounded-full",
  },
};
