import { ChemRenderer } from "@/components/chemistry/chem-renderer";
import { cn } from "@/lib/utils";
import { Check, Flag, Lightbulb, X } from "lucide-react";
import { type ReactNode } from "react";

import { type TAttemptReviewSubItem, type TSectionType } from "../../types";
import {
  formatAnswerText,
  getSubItemStatus,
  REVIEW_STATUS_LABEL,
} from "../../utils/attempt-review.utils";
import { getMatchingOptions } from "../matching.types";

export type TAttemptReviewSubItemProps = {
  subItem: TAttemptReviewSubItem;
  sectionType: TSectionType;
  showContent: boolean;
  /** Ẩn khi câu chỉ có một ý, vì tổng điểm của câu đã hiện ở tiêu đề. */
  showPoints?: boolean;
  /** Nhãn thay cho `label` của ý, ví dụ số câu nối tiếp trong chùm MCQ. */
  displayLabel?: string;
};

function isOptionMatch({
  option,
  letter,
  answer,
}: {
  option: string;
  letter: string;
  answer: string | null;
}): boolean {
  if (!answer) return false;

  return (
    answer.trim().toUpperCase() === letter ||
    answer.trim().toLowerCase() === option.trim().toLowerCase()
  );
}

function McqOptions({ subItem }: { subItem: TAttemptReviewSubItem }) {
  const options = subItem.options && subItem.options.length > 0 ? subItem.options : [];

  if (options.length === 0) return null;

  return (
    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {options.map((option, index) => {
        const letter = String.fromCharCode(65 + index);
        const isCorrect = isOptionMatch({
          option,
          letter,
          answer: subItem.correctAnswer,
        });
        const isChosen = isOptionMatch({
          option,
          letter,
          answer: subItem.selectedAnswer,
        });

        return (
          <li
            key={letter}
            className={cn(
              "flex items-start gap-2.5 rounded-lg border p-3 text-sm",
              isCorrect && "border-success-500 bg-success-50",
              isChosen && !isCorrect && "border-error-500 bg-error-50",
              !isCorrect && !isChosen && "border-border bg-card",
            )}
          >
            <span className="font-bold">{letter}.</span>
            <div className="flex-1">
              <ChemRenderer content={option} />
              {isCorrect && (
                <span className="text-success-700 ml-2 text-xs font-semibold">Đáp án đúng</span>
              )}
              {isChosen && !isCorrect && (
                <span className="text-error-700 ml-2 text-xs font-semibold">Bạn chọn</span>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Ghép hợp: hiện cả chữ cái và nội dung phương án, ví dụ "B. Al(OH)3". */
function formatChipValue({
  subItem,
  sectionType,
  answer,
}: {
  subItem: TAttemptReviewSubItem;
  sectionType: TSectionType;
  answer: string | null;
}): ReactNode {
  const text = formatAnswerText(answer);

  if (sectionType !== "matching" || !answer) return text;

  const option = getMatchingOptions([subItem]).find(
    (item) => item.letter === answer.trim().toUpperCase(),
  );

  if (!option?.content) return text;

  return (
    <span className="inline-flex items-center gap-1.5">
      {option.letter}.
      <span className="font-medium [&_p]:m-0">
        <ChemRenderer content={option.content} />
      </span>
    </span>
  );
}

function AnswerChip({
  tone,
  label,
  value,
}: {
  tone: "correct" | "wrong" | "neutral";
  label: string;
  value: ReactNode;
}) {
  const Icon = { correct: Check, wrong: X, neutral: null }[tone];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-sm",
        tone === "correct" && "border-success-500/40 bg-success-50 text-success-700",
        tone === "wrong" && "border-error-500/40 bg-error-50 text-error-700",
        tone === "neutral" && "border-border bg-muted text-muted-foreground",
      )}
    >
      {Icon && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
      <span className="text-xs">{label}:</span>
      <span className="font-bold">{value}</span>
    </span>
  );
}

export function AttemptReviewSubItem({
  subItem,
  sectionType,
  showContent,
  showPoints = true,
  displayLabel,
}: TAttemptReviewSubItemProps) {
  const status = getSubItemStatus(subItem);
  // Câu MCQ đã có danh sách phương án tô màu (đáp án đúng, phương án đã chọn) nên không lặp lại
  // bằng chip. Câu bỏ trống vẫn hiện chip vì không có phương án nào được đánh dấu "Bạn chọn".
  const hasOptionList =
    sectionType === "group_mcq" && Boolean(subItem.options && subItem.options.length > 0);
  const showAnswerChips = !(hasOptionList && status !== "unanswered");
  const hasAcceptable =
    sectionType === "short_answer" && (subItem.acceptableAnswers?.length ?? 0) > 0;

  return (
    <div
      id={`review-subitem-${subItem.subItemId}`}
      className="border-border scroll-mt-24 space-y-3 border-t pt-4 first:border-t-0 first:pt-0"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        {showContent ? (
          <div className="text-foreground flex flex-1 items-start gap-2 text-sm leading-relaxed font-medium">
            <span className="shrink-0 font-bold">{displayLabel ?? subItem.label}.</span>
            <ChemRenderer content={subItem.content} />
          </div>
        ) : (
          <span className="text-muted-foreground text-xs font-semibold">
            {displayLabel ?? `Ý ${subItem.label}`}
          </span>
        )}

        <div className="text-muted-foreground flex shrink-0 items-center gap-2 text-xs tabular-nums">
          {subItem.isFlagged && (
            <span className="text-warning-700 inline-flex items-center gap-1 font-medium">
              <Flag className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              Đã đánh dấu
            </span>
          )}
          {showPoints && subItem.points !== null && (
            <span>
              {subItem.pointsEarned ?? "0.00"}/{subItem.points} điểm
            </span>
          )}
          <span className="sr-only">Kết quả: {REVIEW_STATUS_LABEL[status]}</span>
        </div>
      </div>

      {sectionType === "group_mcq" && <McqOptions subItem={subItem} />}

      {showAnswerChips && (
        <div className="flex flex-wrap gap-2">
          {status === "correct" ? (
            <AnswerChip
              tone="correct"
              label="Bạn trả lời đúng"
              value={formatChipValue({ subItem, sectionType, answer: subItem.selectedAnswer })}
            />
          ) : (
            <>
              <AnswerChip
                tone={status === "wrong" ? "wrong" : "neutral"}
                label="Bạn trả lời"
                value={formatChipValue({ subItem, sectionType, answer: subItem.selectedAnswer })}
              />
              <AnswerChip
                tone="correct"
                label="Đáp án đúng"
                value={formatChipValue({ subItem, sectionType, answer: subItem.correctAnswer })}
              />
            </>
          )}
        </div>
      )}

      {hasAcceptable && (
        <p className="text-muted-foreground text-xs">
          Cũng chấp nhận: {subItem.acceptableAnswers?.join(", ")}
        </p>
      )}

      {subItem.explanation && (
        <div className="border-primary-100 bg-primary-50/60 rounded-lg border p-3">
          <p className="text-primary-800 mb-1 inline-flex items-center gap-1.5 text-xs font-bold">
            <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
            Lời giải
          </p>
          <div className="prose prose-neutral max-w-none text-sm">
            <ChemRenderer content={subItem.explanation} />
          </div>
        </div>
      )}
    </div>
  );
}
