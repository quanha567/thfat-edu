import { DateMark } from "../art/date-mark";
import { ExamCorner } from "../art/exam-art";
import { AnswerSheet, GradCap, Pencil } from "../art/exam-items";
import { Ground } from "./ground";
import { type TSceneVariant } from "./scene.types";

const PLANES = [
  { place: "top-28 left-[47%] w-20", turn: "-rotate-12" },
  { place: "top-52 left-[57%] w-12", turn: "rotate-6" },
  { place: "top-24 right-[22%] w-14", turn: "-rotate-6" },
];

const WINDOWS = Array.from({ length: 11 }, (_, index) => 520 + index * 37);

/** Mùa thi: hoàng hôn mùa hạ, sân trường, tán phượng và máy bay giấy. */
export function ExamScene({ variant }: { variant: TSceneVariant }) {
  return (
    <>
      <div className="from-holiday-dusk-top via-holiday-dusk-mid to-holiday-dusk-low absolute inset-0 bg-gradient-to-b via-55%" />
      <div className="bg-tet-yellow/70 absolute right-[8%] bottom-10 size-72 rounded-full blur-2xl" />
      {variant === "hero" &&
        PLANES.map((plane) => (
          <svg
            key={plane.place}
            viewBox="0 0 120 60"
            className={`absolute hidden md:block ${plane.place} ${plane.turn}`}
          >
            <path
              d="M0 46 Q 30 60 56 34"
              className="stroke-holiday-cream"
              fill="none"
              strokeWidth="1.5"
              strokeDasharray="4 5"
            />
            <path d="M52 30 L 118 4 L 86 52 L 76 36 Z" className="fill-holiday-cream" />
            <path d="M76 36 L 118 4 L 80 48 Z" className="fill-holiday-surface-strong" />
          </svg>
        ))}
      {variant === "hero" && <ExamCorner className="absolute top-14 left-0 w-44 md:w-80" />}
      <DateMark variant={variant} title="THPT" caption="Kỳ thi tốt nghiệp">
        <svg viewBox="-42 -20 84 52" className="w-32">
          <GradCap />
        </svg>
      </DateMark>
      <ExamCorner className="absolute top-14 right-0 hidden w-52 -scale-x-100 md:block" />
      <Ground variant={variant}>
        <g className="fill-holiday-dusk-deep">
          <path d="M500 160 V70 H640 V50 L720 14 L800 50 V70 H940 V160 Z" />
          <path d="M0 160 Q 60 70 130 120 Q 190 60 260 130 Q 330 100 380 160 Z M1060 160 Q 1120 80 1190 125 Q 1260 50 1340 120 Q 1400 90 1440 130 V160 Z" />
        </g>
        {WINDOWS.map((x) => (
          <g key={x} className="fill-tet-yellow">
            <rect x={x} y="86" width="18" height="22" rx="2" />
            <rect x={x} y="122" width="18" height="22" rx="2" />
          </g>
        ))}
        <circle cx="720" cy="52" r="14" className="fill-holiday-cream" />
        <path
          d="M720 52 V 43 M720 52 L 728 55"
          className="stroke-holiday-dusk-deep"
          strokeWidth="2.5"
        />
        <g transform="translate(1030 50) rotate(8)">
          <AnswerSheet />
        </g>
        <g transform="translate(330 150) rotate(-14)">
          <Pencil />
        </g>
        <path d="M0 158 H 1440 V 200 H 0 Z" className="fill-background" />
      </Ground>
    </>
  );
}
