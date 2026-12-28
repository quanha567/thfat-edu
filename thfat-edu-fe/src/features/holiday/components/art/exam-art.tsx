import { useId } from "react";

import { RadialFill } from "./radial-fill";

type TArtProps = { className?: string };

const PETAL_PATH =
  "M0 0 C -3 -4 -11 -9 -9 -16 C -6 -20 -2 -17 0 -19 C 2 -17 6 -20 9 -16 C 11 -9 3 -4 0 0 Z";

const FLOWERS = [
  { x: 40, y: 36, size: 1.3, turn: 10 },
  { x: 78, y: 58, size: 1.1, turn: -30 },
  { x: 62, y: 86, size: 0.9, turn: 40 },
  { x: 120, y: 48, size: 1.4, turn: 20 },
  { x: 150, y: 84, size: 1, turn: -12 },
  { x: 104, y: 104, size: 0.75, turn: 55 },
  { x: 176, y: 46, size: 0.85, turn: -45 },
  { x: 24, y: 82, size: 0.8, turn: 5 },
];

const FRONDS = [
  { x: 96, y: 24, angle: -8 },
  { x: 130, y: 100, angle: 40 },
  { x: 182, y: 70, angle: 15 },
  { x: 36, y: 100, angle: 85 },
];

const LEAFLETS = [6, 14, 22, 30, 38, 46];

function Poinciana() {
  const id = useId();

  return (
    <>
      <defs>
        <RadialFill id={id} from="--tet-yellow" to="--tet-red" radius={13} />
      </defs>
      {[72, 144, 216, 288].map((angle) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <path
            d={PETAL_PATH}
            fill={`url(#${id})`}
            className="stroke-tet-red-strong"
            strokeWidth="0.5"
          />
          <path
            d="M0 -3 Q 1 -10 -2 -15 M0 -3 Q 1 -10 4 -15"
            className="stroke-tet-red-strong/60"
            fill="none"
            strokeWidth="0.5"
          />
        </g>
      ))}
      <path d={PETAL_PATH} className="fill-holiday-cream stroke-tet-red" strokeWidth="0.5" />
      <path
        d="M0 -6 v-9 M-3 -8 l-2 -6 M3 -8 l2 -6"
        className="stroke-tet-red"
        fill="none"
        strokeWidth="0.9"
      />
      <path
        d="M0 0 Q -4 9 -11 12 M0 0 Q 0 10 2 15 M0 0 Q 4 9 10 11"
        className="stroke-holiday-cream"
        fill="none"
        strokeWidth="0.6"
      />
      <g className="fill-tet-yellow">
        <circle cx="-11" cy="12" r="1.3" />
        <circle cx="2" cy="15" r="1.3" />
        <circle cx="10" cy="11" r="1.3" />
      </g>
      <circle r="2.5" className="fill-tet-yellow" />
    </>
  );
}

/** Cành phượng vĩ, hoa của mùa thi. */
export function ExamCorner({ className }: TArtProps) {
  return (
    <svg viewBox="0 0 260 200" className={className} aria-hidden="true" focusable="false">
      <g className="stroke-holiday-branch" fill="none" strokeLinecap="round">
        <path d="M-8 2 Q 30 20 70 44 Q 110 60 190 46" strokeWidth="6" />
        <path d="M70 44 Q 72 76 100 104 M20 14 Q 16 50 28 82" strokeWidth="3" />
      </g>
      {FRONDS.map((frond) => (
        <g
          key={`${frond.x}-${frond.y}`}
          transform={`translate(${frond.x} ${frond.y}) rotate(${frond.angle})`}
        >
          <line x2="52" className="stroke-holiday-leaf" strokeWidth="1.5" />
          {LEAFLETS.map((x) => (
            <g key={x} className="fill-holiday-leaf">
              <ellipse cx={x} cy="-5" rx="2.4" ry="5.5" transform={`rotate(20 ${x} -5)`} />
              <ellipse cx={x} cy="5" rx="2.4" ry="5.5" transform={`rotate(-20 ${x} 5)`} />
            </g>
          ))}
        </g>
      ))}
      {FLOWERS.map((flower) => (
        <g
          key={`${flower.x}-${flower.y}`}
          transform={`translate(${flower.x} ${flower.y}) scale(${flower.size}) rotate(${flower.turn})`}
        >
          <Poinciana />
        </g>
      ))}
    </svg>
  );
}

export function ExamMotif({ className }: TArtProps) {
  return (
    <svg viewBox="-20 -20 40 40" className={className} aria-hidden="true" focusable="false">
      {[0, 72, 144, 216, 288].map((angle) => (
        <path key={angle} d={PETAL_PATH} transform={`rotate(${angle})`} fill="currentColor" />
      ))}
      <circle r="3" className="fill-tet-yellow" />
    </svg>
  );
}
