import { cn } from "@/lib/utils";

import { type TReviewSectionView, type TReviewStatus } from "../../utils/attempt-review.utils";

const DOT_CLASS: Record<TReviewStatus, string> = {
  correct: "border-success-500 bg-success-50 text-success-700",
  partial: "border-warning-500 bg-warning-50 text-warning-700",
  wrong: "border-error-500 bg-error-50 text-error-700",
  unanswered: "border-border bg-muted text-muted-foreground",
};

const STATUS_SR: Record<TReviewStatus, string> = {
  correct: "đúng",
  partial: "đúng một phần",
  wrong: "sai",
  unanswered: "bỏ trống",
};

export type TAttemptReviewNavProps = {
  views: TReviewSectionView[];
};

/** Mục lục nhảy tới câu. Trạng thái có chữ cho trình đọc màn hình, không chỉ dựa vào màu. */
export function AttemptReviewNav({ views }: TAttemptReviewNavProps) {
  return (
    <nav aria-label="Mục lục câu hỏi" className="space-y-4">
      <p className="text-primary-900 text-sm font-bold">Mục lục câu hỏi</p>
      {views.map(({ section, questions }) => (
        <div key={section.sectionId} className="space-y-2">
          <p className="text-foreground text-xs font-bold">{section.title}</p>
          <ul className="flex flex-wrap gap-2">
            {questions
              .flatMap(({ units }) => units)
              .map(({ number, status, anchorId }) => (
                <li key={anchorId}>
                  <a
                    href={`#${anchorId}`}
                    className={cn(
                      "focus-visible:ring-ring inline-flex h-11 min-w-11 items-center justify-center rounded-lg border px-2 text-sm font-semibold focus-visible:ring-2 focus-visible:outline-none",
                      DOT_CLASS[status],
                    )}
                  >
                    {number}
                    <span className="sr-only"> ({STATUS_SR[status]})</span>
                  </a>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
