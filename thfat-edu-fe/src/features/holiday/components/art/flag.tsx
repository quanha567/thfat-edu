const STAR =
  "M0 -30 L6.74 -9.27 L28.53 -9.27 L10.9 3.54 L17.63 24.27 L0 11.46 L-17.63 24.27 L-10.9 3.54 L-28.53 -9.27 L-6.74 -9.27 Z";

/** Quốc kỳ Việt Nam tỉ lệ 2:3, ngôi sao ở chính giữa; góc trên trái tại (0, 0), rộng 150. */
export function Flag() {
  return (
    <g>
      <rect
        width="150"
        height="100"
        className="fill-tet-red stroke-holiday-gold"
        strokeWidth="1.5"
      />
      <path d={STAR} transform="translate(75 50)" className="fill-tet-yellow" />
    </g>
  );
}

/** Cờ trên cột, chân cột tại (0, 0). */
export function FlagPole({ height }: { height: number }) {
  return (
    <g>
      <path d={`M0 0 V ${-height}`} className="stroke-holiday-gold" strokeWidth="3" />
      <g transform={`translate(2 ${-height}) scale(0.3)`}>
        <Flag />
      </g>
    </g>
  );
}
