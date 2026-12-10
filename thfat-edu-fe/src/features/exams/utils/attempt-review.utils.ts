import {
  type TAttemptReviewQuestion,
  type TAttemptReviewSection,
  type TAttemptReviewSubItem,
} from "../types";

export type TReviewStatus = "correct" | "partial" | "wrong" | "unanswered";

export const REVIEW_STATUS_LABEL: Record<TReviewStatus, string> = {
  correct: "Đúng",
  partial: "Đúng một phần",
  wrong: "Sai",
  unanswered: "Bỏ trống",
};

export function getSubItemStatus(subItem: TAttemptReviewSubItem): TReviewStatus {
  const answer = subItem.selectedAnswer?.trim() ?? "";

  if (answer === "") return "unanswered";

  return subItem.isCorrect ? "correct" : "wrong";
}

/**
 * Đúng mọi ý → "đúng"; đúng một số ý (còn lại sai hoặc bỏ trống) → "đúng một phần"; không đúng ý
 * nào → "sai", hoặc "bỏ trống" khi không trả lời ý nào.
 */
export function getQuestionStatus(question: TAttemptReviewQuestion): TReviewStatus {
  const statuses = question.subItems.map(getSubItemStatus);
  const correctCount = statuses.filter((status) => status === "correct").length;

  if (statuses.length > 0 && correctCount === statuses.length) return "correct";
  if (correctCount > 0) return "partial";
  if (statuses.every((status) => status === "unanswered")) return "unanswered";

  return "wrong";
}

export function formatAnswerText(value: string | null): string {
  if (value === null || value.trim() === "") return "Chưa trả lời";

  const normalized = value.trim().toLowerCase();

  if (normalized === "true") return "Đúng";
  if (normalized === "false") return "Sai";

  return value;
}

/** Một số thứ tự trong đề: một câu hỏi, hoặc một ý của chùm MCQ (mỗi ý tính điểm riêng). */
export type TReviewUnit = {
  number: number;
  status: TReviewStatus;
  anchorId: string;
};

export type TNumberedQuestion = {
  question: TAttemptReviewQuestion;
  number: number;
  status: TReviewStatus;
  units: TReviewUnit[];
};

export type TReviewSectionView = {
  section: TAttemptReviewSection;
  questions: TNumberedQuestion[];
};

/**
 * Chùm MCQ có nhiều ý: mỗi ý là một câu độc lập, nên không có trạng thái "đúng một phần" cho cả
 * chùm. Các dạng khác (Đúng/Sai, Ghép hợp...) tính theo cả câu.
 */
export function isIndependentGroup({
  sectionType,
  question,
}: {
  sectionType: string;
  question: TAttemptReviewQuestion;
}): boolean {
  return sectionType === "group_mcq" && question.subItems.length > 1;
}

function buildUnits({
  sectionType,
  question,
  startNumber,
}: {
  sectionType: string;
  question: TAttemptReviewQuestion;
  startNumber: number;
}): TReviewUnit[] {
  if (!isIndependentGroup({ sectionType, question })) {
    return [
      {
        number: startNumber,
        status: getQuestionStatus(question),
        anchorId: `review-question-${question.questionId}`,
      },
    ];
  }

  return question.subItems.map((subItem, index) => ({
    number: startNumber + index,
    status: getSubItemStatus(subItem),
    anchorId: `review-subitem-${subItem.subItemId}`,
  }));
}

function summarizeUnits(units: TReviewUnit[]): TReviewStatus {
  if (units.every((unit) => unit.status === "correct")) return "correct";
  if (units.every((unit) => unit.status === "unanswered")) return "unanswered";
  if (units.length === 1) return units[0]?.status ?? "wrong";

  return "wrong";
}

/**
 * Đánh số câu liên tục toàn đề (chỉ chùm MCQ chiếm nhiều số, như phòng thi), rồi lọc nếu chỉ xem
 * câu sai.
 */
export function buildReviewView({
  sections,
  onlyMistakes,
}: {
  sections: TAttemptReviewSection[];
  onlyMistakes: boolean;
}): TReviewSectionView[] {
  let counter = 1;

  return sections
    .map((section) => {
      const numbered = section.questions.map((question) => {
        const units = buildUnits({
          sectionType: section.sectionType,
          question,
          startNumber: counter,
        });
        const item: TNumberedQuestion = {
          question,
          number: counter,
          status: summarizeUnits(units),
          units,
        };

        counter += Math.max(1, units.length);

        return item;
      });

      return {
        section,
        questions: onlyMistakes ? numbered.filter((item) => item.status !== "correct") : numbered,
      };
    })
    .filter((view) => view.questions.length > 0);
}

function allUnits(sections: TAttemptReviewSection[]): TReviewUnit[] {
  return buildReviewView({ sections, onlyMistakes: false }).flatMap((view) =>
    view.questions.flatMap((item) => item.units),
  );
}

export function countMistakes(sections: TAttemptReviewSection[]): number {
  return allUnits(sections).filter((unit) => unit.status !== "correct").length;
}

export type TReviewStats = Record<TReviewStatus, number> & { total: number };

/** Đếm theo số thứ tự trong đề: chùm MCQ đếm từng ý, các dạng khác đếm từng câu. */
export function countStatuses(sections: TAttemptReviewSection[]): TReviewStats {
  const stats: TReviewStats = { correct: 0, partial: 0, wrong: 0, unanswered: 0, total: 0 };

  for (const unit of allUnits(sections)) {
    stats[unit.status] += 1;
    stats.total += 1;
  }

  return stats;
}
