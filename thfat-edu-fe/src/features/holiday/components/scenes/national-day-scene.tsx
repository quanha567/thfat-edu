import { DateMark } from "../art/date-mark";
import { Flag, FlagPole } from "../art/flag";
import { Lotus } from "../art/lotus";
import { Mausoleum } from "../art/mausoleum";
import { Ground } from "./ground";
import { type TSceneVariant } from "./scene.types";

const BURSTS = [
  { place: "top-24 left-[32%] size-28", color: "text-holiday-cream" },
  { place: "top-16 right-[4%] size-40", color: "text-tet-pink" },
  { place: "top-20 left-[61%] size-32", color: "text-holiday-gold" },
];

const SPARKS = Array.from({ length: 18 }, (_, index) => index * 20);

const LOTUSES = [
  { x: 110, y: 180, size: 0.8 },
  { x: 250, y: 192, size: 0.55 },
  { x: 1190, y: 190, size: 0.6 },
  { x: 1320, y: 176, size: 1 },
];

/** 2/9: Quốc kỳ, Lăng Bác ở Quảng trường Ba Đình và pháo hoa. */
export function NationalDayScene({ variant }: { variant: TSceneVariant }) {
  return (
    <>
      <div className="from-tet-red-deep via-tet-red-strong to-tet-red absolute inset-0 bg-gradient-to-b" />
      {variant === "hero" &&
        BURSTS.map((burst) => (
          <svg
            key={burst.place}
            viewBox="-50 -50 100 100"
            className={`absolute hidden md:block ${burst.place} ${burst.color}`}
          >
            {SPARKS.map((angle, index) => (
              <g
                key={angle}
                transform={`rotate(${angle})`}
                fill="currentColor"
                stroke="currentColor"
              >
                <line y1="-14" y2={index % 2 ? -32 : -42} strokeWidth="1.2" strokeLinecap="round" />
                <circle cy={index % 2 ? -38 : -47} r="1.6" />
              </g>
            ))}
          </svg>
        ))}
      <DateMark variant={variant} title="2 · 9" caption="Quốc khánh Việt Nam">
        <svg viewBox="-2 -2 154 104" className="mb-2 w-48 drop-shadow-lg">
          <Flag />
        </svg>
      </DateMark>
      <Ground variant={variant}>
        <g transform="translate(720 180)">
          <Mausoleum />
        </g>
        {[440, 480, 960, 1000].map((x) => (
          <g key={x} transform={`translate(${x} 180)`}>
            <FlagPole height={96} />
          </g>
        ))}
        <path d="M0 176 Q 360 164 720 178 T 1440 170 V 200 H 0 Z" className="fill-background" />
        {LOTUSES.map((lotus) => (
          <g key={lotus.x} transform={`translate(${lotus.x} ${lotus.y}) scale(${lotus.size})`}>
            <Lotus />
          </g>
        ))}
      </Ground>
    </>
  );
}
