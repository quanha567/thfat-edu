import { TetBlossom } from "../art/tet-art";

/** Vân đồng tiền mờ, viền vàng kép và huy hiệu hoa mai ở giữa. */
export function TetFooter() {
  return (
    <>
      <svg className="text-holiday-gold absolute inset-0 size-full opacity-10">
        <pattern id="holiday-coins" width="48" height="48" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1">
            <circle cx="24" cy="24" r="24" />
            <circle cx="0" cy="0" r="24" />
            <circle cx="48" cy="0" r="24" />
            <circle cx="0" cy="48" r="24" />
            <circle cx="48" cy="48" r="24" />
          </g>
        </pattern>
        <rect width="100%" height="100%" fill="url(#holiday-coins)" />
      </svg>
      <TetBlossom className="text-holiday-gold absolute -bottom-16 -left-12 size-56 opacity-10" />
      <TetBlossom className="text-holiday-gold absolute -right-10 -bottom-20 size-64 opacity-10" />
      <div className="border-holiday-gold absolute inset-x-0 top-0 h-2 border-t-4 border-b" />
      <div className="border-holiday-gold absolute top-0 left-1/2 flex size-10 -translate-x-1/2 items-center justify-center rounded-b-full border border-t-0 bg-(--holiday-bg-strong)">
        <TetBlossom className="text-tet-yellow size-7" />
      </div>
    </>
  );
}
