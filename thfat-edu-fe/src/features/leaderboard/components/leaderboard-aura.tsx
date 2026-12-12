import { RANK_EFFECT_TONES, SPARKLES } from "../constants/leaderboard-effects.constants";

export type TLeaderboardAuraProps = {
  rank: 1 | 2 | 3;
};

export function LeaderboardRays({ rank }: TLeaderboardAuraProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 ${RANK_EFFECT_TONES[rank].rays}`}
    >
      <div className="leaderboard-rays animate-rays-spin h-full w-full" />
    </div>
  );
}

export function LeaderboardSparkles({ rank }: TLeaderboardAuraProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-30 ${RANK_EFFECT_TONES[rank].sparkle}`}
    >
      {SPARKLES.map((sparkle) => (
        <svg
          key={sparkle.position}
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`animate-sparkle-twinkle absolute drop-shadow-[0_0_6px_currentColor] ${sparkle.position} ${sparkle.size}`}
          style={{ animationDelay: sparkle.delay }}
        >
          <path d="M12 0C12 6.6 6.6 12 0 12C6.6 12 12 17.4 12 24C12 17.4 17.4 12 24 12C17.4 12 12 6.6 12 0Z" />
        </svg>
      ))}
    </div>
  );
}
