import { DateMark } from "../art/date-mark";
import { IndependencePalace } from "../art/independence-palace";
import { Tank } from "../art/tank";
import { Ground } from "./ground";
import { type TSceneVariant } from "./scene.types";

const RAYS = Array.from({ length: 24 }, (_, index) => index * 15);

const DOVES = [
  { place: "top-24 left-[33%] w-20", flip: "" },
  { place: "top-20 right-[8%] w-20", flip: "-scale-x-100" },
  { place: "top-44 right-[3%] w-12", flip: "-scale-x-100" },
];

function Dove({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 100 70" className={className} aria-hidden="true">
      <path
        d="M4 40 Q 24 34 36 40 Q 34 14 62 2 Q 58 26 56 38 Q 70 36 78 26 Q 84 20 92 24 L 98 28 L 90 30 Q 86 50 60 54 Q 40 58 26 50 L 8 62 L 16 46 Z"
        className="fill-holiday-cream"
      />
      <path
        d="M36 40 Q 34 14 62 2 Q 58 26 56 38 Q 48 46 36 40 Z"
        className="fill-holiday-surface-strong"
      />
      <circle cx="84" cy="27" r="1.8" className="fill-tet-red-deep" />
    </svg>
  );
}

/** 30/4: xe tăng tiến vào Dinh Độc Lập trong bình minh. */
export function ReunificationScene({ variant }: { variant: TSceneVariant }) {
  return (
    <>
      <div className="from-tet-red-strong via-tet-red to-gold-700 absolute inset-0 bg-gradient-to-b via-70%" />
      <svg
        viewBox="-100 -100 200 200"
        className="text-holiday-gold absolute right-0 bottom-0 size-[60rem] translate-x-1/3 translate-y-1/2 opacity-20"
      >
        {RAYS.map((angle) => (
          <path
            key={angle}
            d="M0 0 L -6 -100 L 6 -100 Z"
            fill="currentColor"
            transform={`rotate(${angle})`}
          />
        ))}
        <circle r="26" className="fill-holiday-gold" />
      </svg>
      {variant === "hero" &&
        DOVES.map((dove) => (
          <Dove
            key={dove.place}
            className={`absolute hidden md:block ${dove.place} ${dove.flip}`}
          />
        ))}
      <DateMark variant={variant} title="30 · 4" caption="Thống nhất đất nước" />
      <Ground variant={variant}>
        <g transform="translate(660 178)">
          <IndependencePalace />
        </g>
        <path d="M0 176 Q 360 162 720 176 T 1440 170 V 200 H 0 Z" className="fill-background" />
        <g transform="translate(1030 180)">
          <Tank />
        </g>
      </Ground>
    </>
  );
}
