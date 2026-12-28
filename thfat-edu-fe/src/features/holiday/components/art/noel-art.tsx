type TArtProps = { className?: string };

export function NoelAccent({ className }: TArtProps) {
  return (
    <svg viewBox="0 0 70 70" className={className} aria-hidden="true" focusable="false">
      <rect x="6" y="26" width="58" height="40" rx="4" className="fill-tet-red" />
      <rect x="3" y="18" width="64" height="12" rx="3" className="fill-tet-red-strong" />
      <path d="M46 26 H64 V62 Q64 66 60 66 H46 Z" className="fill-tet-red-deep/30" />
      <rect x="30" y="18" width="10" height="48" className="fill-holiday-gold" />
      <rect x="35" y="18" width="5" height="48" className="fill-gold-600/50" />
      <path
        d="M35 18 C 22 2 10 10 18 18 Z M35 18 C 48 2 60 10 52 18 Z"
        className="fill-holiday-gold"
      />
    </svg>
  );
}
