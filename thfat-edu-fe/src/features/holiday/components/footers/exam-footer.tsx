import { ExamMotif } from "../art/exam-art";
import { AnswerSheet, GradCap, Pencil } from "../art/exam-items";
import { FooterGround } from "./footer-ground";

const FALLEN = [
  "left-[6%] bottom-2 size-6 rotate-12",
  "left-[14%] bottom-6 size-4 -rotate-12",
  "left-[38%] top-3 size-4 rotate-45",
  "right-[24%] bottom-3 size-5 -rotate-45",
  "right-[9%] bottom-8 size-7 rotate-6",
  "right-[4%] top-6 size-4",
];

/** Hoàng hôn sân trường: hàng cây, mái trường và hoa phượng rơi. */
export function ExamFooter() {
  return (
    <>
      <div className="from-holiday-dusk-top to-holiday-dusk-mid absolute inset-0 bg-gradient-to-b" />
      <div className="from-tet-red via-holiday-gold to-tet-red absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r" />
      <FooterGround>
        <g className="fill-holiday-dusk-deep">
          <path d="M0 120 V90 Q 40 50 90 82 Q 140 40 200 84 Q 250 62 300 96 H 560 V72 H 650 L 720 40 L 790 72 H 880 V96 H 1140 Q 1190 58 1240 86 Q 1300 40 1360 82 Q 1400 62 1440 88 V120 Z" />
        </g>
        {Array.from({ length: 12 }, (_, index) => (
          <rect
            key={index}
            x={576 + index * 25}
            y="84"
            width="10"
            height="14"
            className="fill-tet-yellow"
          />
        ))}
        <g transform="translate(400 36) rotate(-8) scale(0.65)">
          <AnswerSheet />
        </g>
        <g transform="translate(940 96) rotate(-10)">
          <Pencil />
        </g>
        <g transform="translate(720 34) scale(0.9)">
          <GradCap />
        </g>
        <text
          x="260"
          y="108"
          textAnchor="middle"
          fontSize="24"
          fontWeight="900"
          className="fill-holiday-gold"
        >
          KỲ THI THPT
        </text>
        <text
          x="1180"
          y="108"
          textAnchor="middle"
          fontSize="24"
          fontWeight="900"
          className="fill-holiday-gold"
        >
          VƯỢT VŨ MÔN
        </text>
      </FooterGround>
      {FALLEN.map((place) => (
        <ExamMotif key={place} className={`text-tet-red absolute ${place}`} />
      ))}
    </>
  );
}
