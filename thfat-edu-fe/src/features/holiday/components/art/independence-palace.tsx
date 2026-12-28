import { FlagPole } from "./flag";

const COLUMNS = Array.from({ length: 27 }, (_, index) => -201 + index * 15);

/** Mặt tiền Dinh Độc Lập với rèm hoa đốt trúc, chân công trình tại (0, 0). */
export function IndependencePalace() {
  return (
    <g>
      <g className="fill-holiday-surface">
        <path d="M-230 0 V-34 H230 V0 Z" />
        <path d="M-210 -34 V-92 H210 V-34 Z" />
        <path d="M-225 -92 H225 V-102 H-225 Z M-64 -102 V-126 H64 V-102 Z M-76 -126 H76 V-134 H-76 Z" />
      </g>
      <g className="fill-tet-red-deep/70">
        {COLUMNS.map((x) => (
          <rect key={x} x={x} y="-86" width="7" height="48" rx="3.5" />
        ))}
        <path d="M-30 0 V-30 H30 V0 Z" />
      </g>
      <g transform="translate(0 -134)">
        <FlagPole height={44} />
      </g>
    </g>
  );
}
