type TArtProps = { className?: string };

const STAR_PATH =
  "M0 -10 L2.35 -3.24 L9.51 -3.09 L3.8 1.24 L5.88 8.09 L0 4 L-5.88 8.09 L-3.8 1.24 L-9.51 -3.09 L-2.35 -3.24 Z";

export function NationalMotif({ className }: TArtProps) {
  return (
    <svg viewBox="-11 -11 22 22" className={className} aria-hidden="true" focusable="false">
      <path d={STAR_PATH} fill="currentColor" />
    </svg>
  );
}
