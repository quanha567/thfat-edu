const COLUMNS = [-92, -56, -20, 20, 56, 92];

/** Lăng Chủ tịch Hồ Chí Minh ở Quảng trường Ba Đình, chân công trình tại (0, 0). */
export function Mausoleum() {
  return (
    <g>
      <g className="fill-holiday-surface-strong">
        <path d="M-190 0 V-18 H190 V0 Z M-160 -18 V-32 H160 V-18 Z" />
        <path d="M-120 -32 V-48 H120 V-32 Z" />
        <path d="M-112 -108 H112 V-128 H-112 Z M-88 -128 V-142 H88 V-128 Z M-66 -142 V-154 H66 V-142 Z" />
      </g>
      <path d="M-100 -108 H100 V-48 H-100 Z" className="fill-tet-red-deep" />
      <g className="fill-holiday-surface">
        {COLUMNS.map((x) => (
          <rect key={x} x={x - 7} y="-108" width="14" height="60" />
        ))}
      </g>
      <text
        y="-114"
        textAnchor="middle"
        fontSize="12"
        fontWeight="700"
        className="fill-tet-red-deep"
      >
        HỒ CHÍ MINH
      </text>
    </g>
  );
}
