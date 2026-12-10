import { cn } from "@/lib/utils";
import { Check, CircleDot, type LucideIcon, ListChecks, Minus, X } from "lucide-react";

import { type TReviewStats } from "../../utils/attempt-review.utils";

type TStat = { key: keyof TReviewStats; label: string; icon: LucideIcon; tone: string };

const STATS: TStat[] = [
  { key: "total", label: "Tổng số câu", icon: ListChecks, tone: "bg-primary-50 text-primary-700" },
  { key: "correct", label: "Đúng", icon: Check, tone: "bg-success-50 text-success-700" },
  {
    key: "partial",
    label: "Đúng một phần",
    icon: CircleDot,
    tone: "bg-warning-50 text-warning-700",
  },
  { key: "wrong", label: "Sai", icon: X, tone: "bg-error-50 text-error-700" },
  { key: "unanswered", label: "Bỏ trống", icon: Minus, tone: "bg-muted text-muted-foreground" },
];

export type TReviewStatTilesProps = {
  stats: TReviewStats;
};

/** Thống kê gọn trên một hàng, nằm trong thẻ tiêu đề. */
export function ReviewStatTiles({ stats }: TReviewStatTilesProps) {
  return (
    <dl className="flex flex-wrap items-center gap-2">
      {STATS.map(({ key, label, icon: Icon, tone }) => (
        <div
          key={key}
          className={cn("flex items-center gap-1.5 rounded-full py-1 pr-3 pl-2 text-sm", tone)}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
          <dt className="text-xs font-medium">{label}</dt>
          <dd className="font-bold tabular-nums">{stats[key]}</dd>
        </div>
      ))}
    </dl>
  );
}
