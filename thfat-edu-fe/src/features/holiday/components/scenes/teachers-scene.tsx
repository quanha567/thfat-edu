import { TeachersAccent, TeachersCorner } from "../art/teachers-art";
import { type TSceneVariant } from "./scene.types";

const CHALK_TEXT = [
  { text: "20 · 11", x: 640, y: 120, size: 54, turn: -6 },
  { text: "H₂O", x: 560, y: 470, size: 40, turn: 8 },
  { text: "CH₃COOH", x: 40, y: 560, size: 30, turn: -4 },
  { text: "2H₂ + O₂ → 2H₂O", x: 1060, y: 110, size: 26, turn: 4 },
  { text: "E = mc²", x: 1270, y: 430, size: 28, turn: -10 },
];

/** 20/11: bảng phấn lớp Hóa có khung gỗ, hình vẽ phấn và bó hoa tặng thầy. */
export function TeachersScene({ variant }: { variant: TSceneVariant }) {
  return (
    <>
      <div className="absolute inset-0 bg-(--holiday-bg)" />
      <svg
        viewBox="0 0 1440 700"
        preserveAspectRatio="xMidYMid slice"
        className="text-holiday-cream absolute inset-0 size-full opacity-20"
      >
        {CHALK_TEXT.map((item) => (
          <text
            key={item.text}
            x={item.x}
            y={item.y}
            fontSize={item.size}
            fill="currentColor"
            transform={`rotate(${item.turn} ${item.x} ${item.y})`}
          >
            {item.text}
          </text>
        ))}
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M760 520 l40 -23 l40 23 v46 l-40 23 l-40 -23 Z M840 520 l34 -20 M760 566 l-34 20" />
          <circle cx="800" cy="543" r="24" />
          <path d="M470 90 h44 M480 90 v40 l-28 56 q-6 14 10 14 h60 q16 0 10 -14 l-28 -56 v-40" />
          <path d="M690 200 c -18 -26 -52 2 0 34 c 52 -32 18 -60 0 -34 Z" />
          <path d="M1180 560 q 60 -40 130 -6 m -12 -14 l 14 15 l -20 6" />
        </g>
      </svg>
      {variant === "hero" && (
        <>
          <TeachersCorner className="absolute top-16 left-0 w-32 md:w-52" />
          <TeachersAccent className="absolute right-[6%] bottom-7 hidden w-28 md:block" />
        </>
      )}
      <TeachersCorner className="absolute right-0 bottom-3 hidden w-52 -scale-100 opacity-90 lg:block" />
      <div className="border-holiday-gold/70 absolute inset-x-3 top-3 bottom-8 rounded-lg border-2 border-dashed opacity-40" />
      {variant !== "flat" && (
        <div className="bg-holiday-branch border-gold-500 absolute inset-x-0 bottom-0 h-4 border-t-4 md:h-7">
          <div className="bg-holiday-cream absolute bottom-full left-[12%] h-2 w-12 rounded-sm" />
          <div className="bg-tet-pink absolute bottom-full left-[18%] h-2 w-9 rounded-sm" />
          <div className="bg-tet-yellow absolute bottom-full left-[23%] h-2 w-10 rounded-sm" />
        </div>
      )}
    </>
  );
}
