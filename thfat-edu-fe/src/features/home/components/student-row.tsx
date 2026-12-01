import { BaseAvatar } from "@/components/base";
import { formatLeaderboardScore } from "@/features/leaderboard/constants/leaderboard.constants";
import { type TLeaderboardItem } from "@/features/leaderboard/types/leaderboard.types";

const RANK_BADGES = {
  1: "bg-gradient-to-br from-gold-300 via-gold-400 to-gold-500 text-primary-950 ring-1 ring-gold-300/60 shadow-xs",
  2: "bg-gradient-to-br from-neutral-200 via-neutral-300 to-neutral-400 text-neutral-800 ring-1 ring-neutral-300/60 shadow-xs",
  3: "bg-gradient-to-br from-gold-600 via-gold-700 to-gold-800 text-white ring-1 ring-gold-600/60 shadow-xs",
} as const;

type TStudentRowProps = {
  student: TLeaderboardItem;
  isLast?: boolean;
};

function getRankBadgeClass(rank: number): string {
  if (rank === 1 || rank === 2 || rank === 3) return RANK_BADGES[rank];

  return "bg-neutral-100 text-neutral-700";
}

export function StudentRow({ student, isLast }: TStudentRowProps) {
  return (
    <div
      className={`flex items-center justify-between py-3 transition-colors hover:bg-neutral-50/70 sm:py-3.5 ${
        !isLast ? "border-b border-neutral-100 " : ""
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        {/* Rank Number Badge */}
        <div
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-black ${getRankBadgeClass(student.rank)}`}
        >
          {student.rank}
        </div>

        {/* Student Avatar Photo */}
        <BaseAvatar
          src={student.avatarUrl ?? undefined}
          name={student.fullName}
          size="md"
          className="h-9 w-9 shrink-0 ring-2 ring-neutral-100"
        />

        {/* Name and School */}
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-neutral-900">{student.fullName}</p>
          <p className="truncate text-xs text-neutral-500">{student.schoolName || "—"}</p>
        </div>
      </div>

      {/* Score */}
      <div className="shrink-0 pl-3 text-right">
        <span className="text-sm font-extrabold text-neutral-900">
          {formatLeaderboardScore(student.totalScore)}{" "}
          <span className="text-xs font-medium text-neutral-500">điểm</span>
        </span>
      </div>
    </div>
  );
}
