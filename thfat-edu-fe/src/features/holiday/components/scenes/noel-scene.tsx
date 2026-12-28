import { NoelAccent } from "../art/noel-art";
import { Pine } from "../art/pine";
import { Ground } from "./ground";
import { type TSceneVariant } from "./scene.types";

/** Vị trí sao và tuyết tính sẵn (không random) để server và client khớp nhau. */
const DOTS = Array.from({ length: 70 }, (_, index) => ({
  x: (index * 397) % 1440,
  y: (index * 173) % 460,
  r: index % 7 === 0 ? 3 : 1.4,
}));

const PINES = [
  { x: 40, y: 150, size: 1.2 },
  { x: 100, y: 164, size: 0.8 },
  { x: 250, y: 158, size: 0.6 },
  { x: 1120, y: 160, size: 0.7 },
  { x: 1290, y: 152, size: 1.4 },
  { x: 1370, y: 166, size: 1 },
];

/** Noel: đêm trăng nhiều sao, đồi tuyết và rừng thông. */
export function NoelScene({ variant }: { variant: TSceneVariant }) {
  return (
    <>
      <div className="from-holiday-night-deep to-holiday-night absolute inset-0 bg-gradient-to-b" />
      <svg
        viewBox="0 0 1440 700"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 size-full"
      >
        {DOTS.map((dot) => (
          <circle
            key={`${dot.x}-${dot.y}`}
            cx={dot.x}
            cy={dot.y}
            r={dot.r}
            className="fill-holiday-cream opacity-60"
          />
        ))}
      </svg>
      <div className="bg-holiday-gold/25 absolute top-12 right-[26%] size-52 rounded-full blur-2xl" />
      <svg viewBox="0 0 100 100" className="absolute top-20 right-[29%] hidden w-28 md:block">
        <circle cx="50" cy="50" r="46" className="fill-holiday-gold" />
        <g className="fill-gold-500 opacity-40">
          <circle cx="34" cy="36" r="10" />
          <circle cx="64" cy="60" r="14" />
          <circle cx="62" cy="26" r="6" />
        </g>
      </svg>
      {variant === "hero" && (
        <NoelAccent className="absolute right-[20%] bottom-12 z-10 hidden w-20 md:block" />
      )}
      <Ground variant={variant}>
        <path
          d="M0 130 Q 250 60 520 125 T 1010 110 T 1440 100 V 200 H 0 Z"
          className="fill-holiday-cream opacity-40"
        />
        <path d="M0 160 Q 300 120 700 165 T 1440 140 V 200 H 0 Z" className="fill-background" />
        <g transform="translate(920 118)">
          <path d="M0 0 H86 V48 H0 Z" className="fill-holiday-branch" />
          <path d="M-12 4 L 43 -34 L 98 4 Z" className="fill-tet-red" />
          <path
            d="M-12 4 L 43 -34 L 98 4 L 88 6 L 43 -22 L -2 6 Z"
            className="fill-holiday-cream"
          />
          <g className="fill-tet-yellow">
            <rect x="12" y="14" width="18" height="16" rx="2" />
            <rect x="56" y="14" width="18" height="16" rx="2" />
          </g>
          <rect x="36" y="24" width="14" height="24" rx="6" className="fill-holiday-night-deep" />
        </g>
        {PINES.map((pine) => (
          <g key={pine.x} transform={`translate(${pine.x} ${pine.y}) scale(${pine.size})`}>
            <Pine />
          </g>
        ))}
      </Ground>
    </>
  );
}
