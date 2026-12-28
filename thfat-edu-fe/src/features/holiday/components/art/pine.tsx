const TIERS = [
  { top: -62, base: 8, half: 56 },
  { top: -98, base: -30, half: 45 },
  { top: -132, base: -68, half: 33 },
];

/** Cây thông ba tầng có mảng tối một bên và tuyết đọng, gốc tại (0, 0). */
export function Pine() {
  return (
    <g>
      <rect x="-7" y="4" width="14" height="18" className="fill-holiday-branch" />
      {TIERS.map(({ top, base, half }) => (
        <g key={top}>
          <path
            d={`M0 ${top} L ${half} ${base} Q ${half / 2} ${base - 10} 0 ${base} Q ${-half / 2} ${base - 10} ${-half} ${base} Z`}
            className="fill-holiday-leaf"
          />
          <path
            d={`M0 ${top} L ${half} ${base} Q ${half / 2} ${base - 10} 0 ${base} Z`}
            className="fill-holiday-pine-deep/35"
          />
          <path
            d={`M0 ${top} L ${half * 0.45} ${top + (base - top) * 0.45} Q ${half * 0.2} ${top + 16} 0 ${top + 28} Q ${-half * 0.2} ${top + 14} ${-half * 0.45} ${top + (base - top) * 0.45} Z`}
            className="fill-holiday-cream"
          />
        </g>
      ))}
    </g>
  );
}
