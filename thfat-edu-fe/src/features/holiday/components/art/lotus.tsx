import { useId } from "react";

import { RadialFill } from "./radial-fill";

const BACK = [-70, -42, 42, 70];

const FRONT = [-24, 24, 0];

const PETAL = "M0 0 C -20 -14 -20 -46 0 -70 C 20 -46 20 -14 0 0 Z";

/** Hoa sen nở trên lá, gốc tại (0, 0). */
export function Lotus() {
  const id = useId();

  return (
    <g>
      <defs>
        <RadialFill id={id} from="--holiday-cream" to="--tet-pink" radius={66} />
      </defs>
      <ellipse cy="6" rx="66" ry="15" className="fill-holiday-leaf" />
      <path
        d="M0 6 L -58 2 M0 6 L -30 18 M0 6 L 34 18 M0 6 L 60 1"
        className="stroke-holiday-cream/35"
      />
      {[...BACK, ...FRONT].map((angle) => (
        <g key={angle} transform={`rotate(${angle}) scale(${Math.abs(angle) > 30 ? 0.82 : 1})`}>
          <path d={PETAL} fill={`url(#${id})`} className="stroke-tet-pink" strokeWidth="1" />
          <path d="M0 -8 Q 2 -36 0 -60" className="stroke-tet-pink/70" fill="none" />
        </g>
      ))}
    </g>
  );
}
