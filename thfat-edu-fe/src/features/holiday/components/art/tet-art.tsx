import { useId } from "react";

import { TET_BLOSSOMS, TET_BUDS, TET_LEAVES } from "../../constants/tet-art.constants";
import { Blossom } from "./tet-blossom";

type TArtProps = { className?: string };

type TPetalGradientProps = { id: string; inner: string; middle: string; outer: string };

function PetalGradient({ id, inner, middle, outer }: TPetalGradientProps) {
  return (
    <radialGradient id={id} cx="0" cy="0" r="18" gradientUnits="userSpaceOnUse">
      <stop offset="0.05" style={{ stopColor: inner }} />
      <stop offset="0.5" style={{ stopColor: middle }} />
      <stop offset="1" style={{ stopColor: outer }} />
    </radialGradient>
  );
}

/** Cành mai vàng và hoa đào, mọc từ góc trên bên trái. Lật bằng `-scale-x-100` cho góc phải. */
export function TetBranch({ className }: TArtProps) {
  const id = useId();
  const fills = { yellow: `url(#${id}-mai)`, pink: `url(#${id}-dao)` };

  return (
    <svg viewBox="0 0 260 200" className={className} aria-hidden="true" focusable="false">
      <defs>
        <PetalGradient
          id={`${id}-mai`}
          inner="var(--gold-600)"
          middle="var(--tet-yellow)"
          outer="var(--holiday-gold)"
        />
        <PetalGradient
          id={`${id}-dao`}
          inner="var(--tet-red)"
          middle="var(--tet-pink)"
          outer="var(--holiday-surface-strong)"
        />
      </defs>

      {/* Cành khẳng khiu, có đốt gãy khúc như đào, mai thật. */}
      <g className="stroke-holiday-branch" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-8 4 L 30 28 L 52 36" strokeWidth="11" />
        <path d="M52 36 L 82 58 L 112 66 L 142 90" strokeWidth="7.5" />
        <path d="M142 90 L 172 108 L 190 128" strokeWidth="5" />
        <path d="M190 128 L 214 146 L 248 188" strokeWidth="2.5" />
        <path d="M50 36 L 74 24 L 104 34 L 128 24 L 176 30 L 214 24" strokeWidth="3" />
        <path d="M84 58 L 96 80 L 78 108 L 80 130 L 56 156 L 46 178" strokeWidth="3.5" />
        <path d="M142 90 L 152 78 L 178 74 L 198 42" strokeWidth="2.5" />
        <path d="M78 108 L 116 110 M 172 108 L 208 100" strokeWidth="1.8" />
      </g>
      <path
        d="M-6 1 L 30 25 L 52 33 L 82 55 L 112 63 L 142 87 L 172 105"
        className="stroke-gold-700/70"
        fill="none"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {TET_LEAVES.map((leaf) => (
        <g
          key={`${leaf.x}-${leaf.y}`}
          transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.angle}) scale(${leaf.size})`}
        >
          <path d="M0 0 C 6 -8 16 -7 24 0 C 16 7 6 8 0 0 Z" className="fill-holiday-leaf" />
          <path d="M2 0 L 20 0" className="stroke-holiday-cream/50" strokeWidth="0.6" />
        </g>
      ))}
      {TET_BUDS.map((bud) => (
        <g
          key={`${bud.x}-${bud.y}`}
          transform={`translate(${bud.x} ${bud.y}) rotate(${bud.angle})`}
        >
          <path
            d="M0 2 C -6 0 -6 -9 0 -10 C 6 -9 6 0 0 2 Z"
            className={bud.color === "yellow" ? "fill-tet-yellow" : "fill-tet-pink"}
          />
          <path d="M-4 0 Q 0 -3 4 0 Q 2 4 0 4 Q -2 4 -4 0 Z" className="fill-holiday-leaf" />
        </g>
      ))}
      {TET_BLOSSOMS.map((blossom) => (
        <Blossom
          key={`${blossom.x}-${blossom.y}`}
          x={blossom.x}
          y={blossom.y}
          size={blossom.size}
          turn={blossom.turn}
          tilt={blossom.tilt}
          fill={fills[blossom.color]}
        />
      ))}
    </svg>
  );
}

export function TetBlossom({ className }: TArtProps) {
  return (
    <svg viewBox="-18 -18 36 36" className={className} aria-hidden="true" focusable="false">
      <Blossom x={0} y={0} size={1} fill="currentColor" />
    </svg>
  );
}

export function TetLantern({ className }: TArtProps) {
  const id = useId();

  return (
    <svg viewBox="0 0 80 160" className={className} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={id} cx="0.38" cy="0.4" r="0.65">
          <stop offset="0" style={{ stopColor: "var(--gold-400)" }} />
          <stop offset="0.45" style={{ stopColor: "var(--tet-red)" }} />
          <stop offset="1" style={{ stopColor: "var(--tet-red-strong)" }} />
        </radialGradient>
      </defs>

      <line x1="40" y1="0" x2="40" y2="34" className="stroke-holiday-gold" strokeWidth="1.5" />
      <rect x="24" y="32" width="32" height="10" rx="3" className="fill-gold-500" />
      <ellipse cx="40" cy="70" rx="36" ry="31" fill={`url(#${id})`} />
      <g className="stroke-holiday-gold" fill="none" strokeWidth="1" opacity="0.65">
        <ellipse cx="40" cy="70" rx="12" ry="31" />
        <ellipse cx="40" cy="70" rx="25" ry="31" />
        <ellipse cx="40" cy="70" rx="36" ry="31" />
      </g>
      <rect x="24" y="99" width="32" height="10" rx="3" className="fill-gold-500" />
      <circle cx="40" cy="116" r="5" className="fill-holiday-gold" />
      <g className="stroke-holiday-gold" strokeWidth="1.4" strokeLinecap="round">
        {[30, 35, 40, 45, 50].map((x) => (
          <line key={x} x1="40" y1="120" x2={x} y2="152" />
        ))}
      </g>
    </svg>
  );
}

export function TetEnvelope({ className }: TArtProps) {
  return (
    <svg viewBox="0 0 60 90" className={className} aria-hidden="true" focusable="false">
      <rect
        x="2"
        y="2"
        width="56"
        height="86"
        rx="6"
        className="fill-tet-red stroke-holiday-gold"
      />
      <path
        d="M3 6 Q 30 40 57 6 L 57 6 Q 57 3 52 2 L 8 2 Q 3 3 3 6 Z"
        className="fill-tet-red-strong"
      />
      <circle
        cx="30"
        cy="28"
        r="10"
        className="fill-holiday-gold stroke-gold-600"
        strokeWidth="1.5"
      />
      <rect
        x="26"
        y="24"
        width="8"
        height="8"
        transform="rotate(45 30 28)"
        className="fill-gold-600"
      />
      <g className="stroke-holiday-gold" fill="none" strokeWidth="1.5" opacity="0.8">
        <path d="M12 80 Q 30 62 48 80" />
        <path d="M18 82 Q 30 71 42 82" />
      </g>
    </svg>
  );
}
