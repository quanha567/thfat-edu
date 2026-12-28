type TRadialFillProps = { id: string; from: string; to: string; radius: number };

/** Chuyển màu toả từ gốc hoạ tiết ra ngoài; `from`, `to` là tên token màu. */
export function RadialFill({ id, from, to, radius }: TRadialFillProps) {
  return (
    <radialGradient id={id} cx="0" cy="0" r={radius} gradientUnits="userSpaceOnUse">
      <stop offset="0.15" style={{ stopColor: `var(${from})` }} />
      <stop offset="1" style={{ stopColor: `var(${to})` }} />
    </radialGradient>
  );
}
