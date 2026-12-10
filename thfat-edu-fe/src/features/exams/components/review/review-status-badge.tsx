import { cn } from "@/lib/utils";
import { Check, CircleDot, type LucideIcon, Minus, X } from "lucide-react";

import { REVIEW_STATUS_LABEL, type TReviewStatus } from "../../utils/attempt-review.utils";

const STATUS_STYLE: Record<TReviewStatus, { icon: LucideIcon; className: string }> = {
  correct: { icon: Check, className: "bg-success-50 text-success-700" },
  partial: { icon: CircleDot, className: "bg-warning-50 text-warning-700" },
  wrong: { icon: X, className: "bg-error-50 text-error-700" },
  unanswered: { icon: Minus, className: "bg-muted text-muted-foreground" },
};

export type TReviewStatusBadgeProps = {
  status: TReviewStatus;
  className?: string;
};

/** Luôn kèm biểu tượng và chữ, không chỉ dựa vào màu (WCAG 2.2 AA). */
export function ReviewStatusBadge({ status, className }: TReviewStatusBadgeProps) {
  const { icon: Icon, className: tone } = STATUS_STYLE[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
        tone,
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {REVIEW_STATUS_LABEL[status]}
    </span>
  );
}
