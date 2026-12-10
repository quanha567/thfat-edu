import { ChemRenderer } from "@/components/chemistry/chem-renderer";
import { cn } from "@/lib/utils";

import { type TSectionType } from "../../types";
import {
  isIndependentGroup,
  type TNumberedQuestion,
  type TReviewStatus,
} from "../../utils/attempt-review.utils";
import { sanitizeDisplayContext } from "../../utils/sanitize-context";
import { AttemptReviewSubItem } from "./attempt-review-sub-item";
import { ReviewMatchingOptions } from "./review-matching-options";
import { ReviewStatusBadge } from "./review-status-badge";

const ACCENT: Record<TReviewStatus, string> = {
  correct: "border-l-success-500",
  partial: "border-l-warning-500",
  wrong: "border-l-error-500",
  unanswered: "border-l-border",
};

export type TAttemptReviewQuestionProps = {
  item: TNumberedQuestion;
  sectionType: TSectionType;
};

export function AttemptReviewQuestion({ item, sectionType }: TAttemptReviewQuestionProps) {
  const { question, number, status } = item;
  const isGroup = isIndependentGroup({ sectionType, question });
  const isSingle = question.subItems.length === 1;
  const context = sanitizeDisplayContext(
    question.contextContent,
    sectionType,
    question.subItems.length > 0,
  );
  const label =
    question.subItems.length > 1 && sectionType === "group_mcq"
      ? `Chùm câu hỏi (Câu ${number} – ${number + question.subItems.length - 1})`
      : `Câu ${number}`;

  return (
    <article
      id={`review-question-${question.questionId}`}
      className={cn(
        "border-border bg-card scroll-mt-24 space-y-4 rounded-xl border border-l-4 p-5 shadow-xs",
        isGroup ? "border-l-primary-200" : ACCENT[status],
      )}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-1 items-start gap-2.5 text-sm leading-relaxed">
          <h3 className="bg-primary-100 text-primary-800 shrink-0 rounded-md px-2.5 py-1 text-xs font-bold">
            {label}
          </h3>
          {context && (
            <div className="prose prose-neutral max-w-none pt-0.5 text-sm font-medium">
              <ChemRenderer content={context} />
            </div>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="text-foreground bg-muted rounded-full px-2.5 py-1 text-xs font-bold tabular-nums">
            {question.points.earned}/{question.points.max} điểm
          </span>
          {!isSingle && !isGroup && <ReviewStatusBadge status={status} />}
        </div>
      </header>

      {question.imageUrl && (
        <div className="border-border bg-muted/50 flex justify-center overflow-hidden rounded-lg border p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={question.imageUrl}
            alt={`Hình minh họa câu ${number}`}
            className="max-h-80 max-w-full rounded-md object-contain"
          />
        </div>
      )}

      {sectionType === "matching" && <ReviewMatchingOptions subItems={question.subItems} />}

      <div className="space-y-4">
        {question.subItems.map((subItem, index) => (
          <AttemptReviewSubItem
            key={subItem.subItemId}
            subItem={subItem}
            showPoints={!isSingle}
            displayLabel={
              !isSingle && sectionType === "group_mcq" ? `Câu ${number + index}` : undefined
            }
            sectionType={sectionType}
            showContent={!isSingle && subItem.content.trim() !== question.contextContent.trim()}
          />
        ))}
      </div>
    </article>
  );
}
