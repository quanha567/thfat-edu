import { CONFETTI_PIECES } from "../constants/leaderboard-effects.constants";

export function LeaderboardConfetti() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 -top-4 bottom-0 z-0 overflow-hidden"
    >
      {CONFETTI_PIECES.map((piece) => (
        <div
          key={piece.left}
          className="animate-confetti-fall absolute top-0 h-full opacity-0"
          style={{
            left: piece.left,
            animationDuration: piece.duration,
            animationDelay: piece.delay,
          }}
        >
          <span
            className={`animate-confetti-flip block ${piece.shape} ${piece.color}`}
            style={{ animationDelay: piece.delay }}
          />
        </div>
      ))}
    </div>
  );
}
