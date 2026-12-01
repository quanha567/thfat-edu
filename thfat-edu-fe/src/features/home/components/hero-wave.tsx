export function HeroWave() {
  return (
    <div className="pointer-events-none relative w-full overflow-hidden leading-none" aria-hidden>
      <svg
        viewBox="0 0 1440 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="block h-16 w-full sm:h-24 md:h-32"
        preserveAspectRatio="none"
      >
        {/* Hero blue extension (matches hero bottom colour) */}
        <path
          d="M0 0H1440V65C1220 140 940 160 720 115C480 65 240 120 0 80V0Z"
          className="fill-primary-700"
        />

        {/* Delicate curve contour */}
        <path
          d="M0 80C240 120 480 65 720 115C940 160 1220 140 1440 65"
          stroke="currentColor"
          className="text-white/25"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Background entering the next section */}
        <path
          d="M0 82C240 122 480 67 720 117C940 162 1220 142 1440 67V180H0V82Z"
          fill="var(--background)"
        />
      </svg>
    </div>
  );
}
