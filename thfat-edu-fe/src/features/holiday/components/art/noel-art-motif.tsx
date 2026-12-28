type TArtProps = { className?: string };

export function NoelMotif({ className }: TArtProps) {
  return (
    <svg viewBox="-12 -12 24 24" className={className} aria-hidden="true" focusable="false">
      <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none">
        {[0, 60, 120, 180, 240, 300].map((angle) => (
          <path key={angle} d="M0 0 V -10 M-3 -8 L 0 -5 L 3 -8" transform={`rotate(${angle})`} />
        ))}
      </g>
    </svg>
  );
}
