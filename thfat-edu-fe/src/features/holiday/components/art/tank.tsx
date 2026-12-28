import { FlagPole } from "./flag";

const WHEELS = [-52, -26, 0, 26, 52];

/** Xe tăng tiến vào Dinh, quay mũi sang trái; chân xích tại (0, 0). */
export function Tank() {
  return (
    <g>
      <path
        d="M-74 -18 Q-74 0 -56 0 H56 Q76 0 76 -18 Q76 -30 60 -30 H-60 Q-74 -30 -74 -18 Z"
        className="fill-holiday-pine-deep"
      />
      {WHEELS.map((x) => (
        <circle
          key={x}
          cx={x}
          cy="-12"
          r="10"
          className="fill-holiday-leaf stroke-holiday-pine-deep"
          strokeWidth="3"
        />
      ))}
      <path d="M-78 -30 L-50 -48 H58 L72 -30 Z" className="fill-holiday-leaf" />
      <path d="M-28 -48 Q-24 -74 8 -74 Q38 -74 40 -48 Z" className="fill-holiday-pine" />
      <path d="M-24 -63 L-104 -70" className="stroke-holiday-pine" strokeWidth="7" />
      <circle cx="8" cy="-60" r="7" className="fill-tet-red" />
      <g transform="translate(34 -70)">
        <FlagPole height={52} />
      </g>
    </g>
  );
}
