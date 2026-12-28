const PETAL_ANGLES = [0, 72, 144, 216, 288];

const STAMEN_ANGLES = [8, 40, 85, 118, 160, 200, 236, 275, 320, 345];

/** Cánh tròn, gốc hẹp, đầu hơi lượn như cánh mai và đào. */
const PETAL_PATH =
  "M0 0 C -5 -2 -12 -8 -10 -14 C -8 -19 -3 -18 0 -16.5 C 3 -18 8 -19 10 -14 C 12 -8 5 -2 0 0 Z";

type TBlossomProps = {
  x: number;
  y: number;
  size: number;
  fill: string;
  turn?: number;
  tilt?: number;
};

export function Blossom({ x, y, size, fill, turn = 0, tilt = 1 }: TBlossomProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size} ${size * tilt}) rotate(${turn})`}>
      {PETAL_ANGLES.map((angle) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <path d={PETAL_PATH} fill={fill} className="stroke-holiday-cream/50" strokeWidth="0.5" />
          <path
            d="M0 -2 Q 1 -8 0 -12"
            className="stroke-holiday-cream/55"
            fill="none"
            strokeWidth="0.6"
          />
        </g>
      ))}
      {STAMEN_ANGLES.map((angle, index) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <line y2={index % 2 ? -5 : -7} className="stroke-gold-700" strokeWidth="0.4" />
          <circle cy={index % 2 ? -5.4 : -7.4} r="0.8" className="fill-gold-500" />
        </g>
      ))}
      <circle r="1.6" className="fill-gold-700" />
    </g>
  );
}
