import { useId } from "react";

import { RadialFill } from "./radial-fill";

type TArtProps = { className?: string };

const PETAL_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

const TONES = {
  yellow: { from: "--gold-600", to: "--tet-yellow" },
  cream: { from: "--tet-yellow", to: "--holiday-cream" },
  pink: { from: "--tet-red", to: "--tet-pink" },
} as const;

const FLOWERS: { x: number; y: number; size: number; tone: keyof typeof TONES }[] = [
  { x: 52, y: 46, size: 1.7, tone: "yellow" },
  { x: 112, y: 34, size: 1.1, tone: "cream" },
  { x: 96, y: 92, size: 1.35, tone: "pink" },
  { x: 40, y: 112, size: 0.95, tone: "cream" },
  { x: 160, y: 56, size: 1.25, tone: "yellow" },
  { x: 150, y: 118, size: 0.8, tone: "pink" },
  { x: 206, y: 34, size: 0.75, tone: "cream" },
];

type TTone = keyof typeof TONES;

function Daisy({ tone }: { tone: TTone }) {
  const id = useId();

  return (
    <>
      <defs>
        <RadialFill id={id} {...TONES[tone]} radius={21} />
      </defs>
      {PETAL_ANGLES.map((angle) => (
        <path
          key={angle}
          d="M0 0 C -6 -7 -5 -19 0 -21 C 5 -19 6 -7 0 0 Z"
          transform={`rotate(${angle + 15})`}
          fill={`url(#${id})`}
          className="opacity-75"
        />
      ))}
      {PETAL_ANGLES.map((angle) => (
        <path
          key={angle}
          d="M0 0 C -5 -6 -4 -15 0 -17 C 4 -15 5 -6 0 0 Z"
          transform={`rotate(${angle})`}
          fill={`url(#${id})`}
          className="stroke-gold-700/30"
          strokeWidth="0.4"
        />
      ))}
      <circle r="6.5" className="fill-gold-700" />
      <circle r="4" className="fill-gold-500" />
      {PETAL_ANGLES.map((angle) => (
        <circle
          key={angle}
          cy="-4.8"
          r="0.9"
          transform={`rotate(${angle})`}
          className="fill-holiday-gold"
        />
      ))}
    </>
  );
}

/** Bó hoa cúc và hướng dương buông từ góc trên. */
export function TeachersCorner({ className }: TArtProps) {
  return (
    <svg viewBox="0 0 260 200" className={className} aria-hidden="true" focusable="false">
      <g className="stroke-holiday-leaf" fill="none" strokeWidth="3" strokeLinecap="round">
        <path d="M-6 0 Q 40 20 52 46 M-6 0 Q 60 10 112 34 M-6 0 Q 60 40 96 92" />
        <path d="M-6 0 Q 10 70 40 112 M-6 0 Q 90 20 160 56 M96 92 Q 130 96 150 118" />
        <path d="M112 34 Q 160 18 206 34" />
      </g>
      {[
        "translate(80 58) rotate(20)",
        "translate(26 74) rotate(95)",
        "translate(128 70) rotate(30)",
        "translate(176 40) rotate(-10)",
        "translate(112 112) rotate(60)",
      ].map((transform) => (
        <path
          key={transform}
          transform={transform}
          d="M0 0 C 8 -12 22 -10 32 0 C 22 10 8 12 0 0 Z"
          className="fill-holiday-leaf"
        />
      ))}
      <path d="M-8 -6 C 26 2 38 18 30 34 C 12 40 -2 26 -8 -6 Z" className="fill-holiday-cream" />
      <path
        d="M2 22 Q 24 26 34 14 M22 26 L 12 48 M26 25 L 34 46"
        className="stroke-tet-red"
        fill="none"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {FLOWERS.map((flower) => (
        <g
          key={`${flower.x}-${flower.y}`}
          transform={`translate(${flower.x} ${flower.y}) scale(${flower.size})`}
        >
          <Daisy tone={flower.tone} />
        </g>
      ))}
    </svg>
  );
}

/** Chồng sách và quả táo tặng thầy cô. */
export function TeachersAccent({ className }: TArtProps) {
  return (
    <svg viewBox="0 0 90 80" className={className} aria-hidden="true" focusable="false">
      <rect x="6" y="60" width="78" height="14" rx="3" className="fill-gold-500" />
      <rect x="12" y="46" width="68" height="14" rx="3" className="fill-holiday-cream" />
      <rect x="8" y="32" width="72" height="14" rx="3" className="fill-holiday-leaf" />
      <path
        d="M44 12 C 32 4 22 14 26 24 C 29 32 38 34 44 31 C 50 34 59 32 62 24 C 66 14 56 4 44 12 Z"
        className="fill-tet-red"
      />
      <path d="M44 12 Q 44 5 50 2" className="stroke-holiday-branch" fill="none" strokeWidth="2" />
    </svg>
  );
}

export function TeachersMotif({ className }: TArtProps) {
  return (
    <svg viewBox="-21 -21 42 42" className={className} aria-hidden="true" focusable="false">
      {PETAL_ANGLES.map((angle) => (
        <ellipse
          key={angle}
          cy="-11"
          rx="3.6"
          ry="9"
          transform={`rotate(${angle})`}
          fill="currentColor"
        />
      ))}
      <circle r="6" className="fill-gold-700" />
    </svg>
  );
}
