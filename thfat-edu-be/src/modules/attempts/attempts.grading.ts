import type { quizSubItems } from "../../db/schema";
import { scoreQuestion } from "./attempts.scoring";

// ── Grading Helpers ────────────────────────────────────────────────────

export function normalizeBooleanAnswer(value: unknown): "true" | "false" | null {
  if (typeof value !== "string" && typeof value !== "boolean" && typeof value !== "number") {
    return null;
  }

  const raw = String(value).trim().toLowerCase();

  if (["true", "t", "đ", "d", "1", "đúng", "dung"].includes(raw)) {
    return "true";
  }

  if (["false", "f", "s", "0", "sai"].includes(raw)) {
    return "false";
  }

  return null;
}

export function removeVietnameseTones(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}

export function normalizeShortAnswer(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, "").replace(",", ".");
}

export function isShortAnswerCorrect(
  userAnswer: string | null | undefined,
  correctAnswer: string | null | undefined,
  acceptableAnswers?: unknown,
): boolean {
  if (!userAnswer) {
    return false;
  }

  const normalizedUser = normalizeShortAnswer(userAnswer);
  const userNoTone = removeVietnameseTones(normalizedUser);

  const checkMatch = (target: string): boolean => {
    const normalizedTarget = normalizeShortAnswer(target);

    return (
      normalizedTarget === normalizedUser || removeVietnameseTones(normalizedTarget) === userNoTone
    );
  };

  if (correctAnswer && checkMatch(correctAnswer)) {
    return true;
  }

  if (Array.isArray(acceptableAnswers)) {
    return acceptableAnswers.some((ans) => {
      if (typeof ans === "string") {
        return checkMatch(ans);
      }

      return false;
    });
  }

  return false;
}

export type TGradedAnswerRow = {
  attemptId: string;
  subItemId: string;
  selectedAnswer: string | null;
  isCorrect: boolean;
  pointsEarned: string;
};

export function gradeQuestion({
  attemptId,
  sectionType,
  subItems,
  answerMap,
}: {
  attemptId: string;
  sectionType: string;
  subItems: Array<typeof quizSubItems.$inferSelect>;
  answerMap: Map<string, string | null>;
}): { points: number; answeredCount: number; rows: TGradedAnswerRow[] } {
  let answeredCount = 0;
  const rows: TGradedAnswerRow[] = [];

  for (const subItem of subItems) {
    const userAnswer = answerMap.get(subItem.id);

    if (userAnswer) {
      answeredCount++;
    }

    rows.push({
      attemptId,
      subItemId: subItem.id,
      selectedAnswer: userAnswer ?? null,
      isCorrect: isSubItemCorrect({ sectionType, subItem, userAnswer }),
      pointsEarned: "0.00",
    });
  }

  const score = scoreQuestion({
    sectionType,
    results: rows.map((row) => row.isCorrect),
  });
  const correctRows = rows.filter((row) => row.isCorrect);

  for (const row of correctRows) {
    row.pointsEarned = (score.earned / correctRows.length).toFixed(2);
  }

  return { points: score.earned, answeredCount, rows };
}

function isSubItemCorrect({
  sectionType,
  subItem,
  userAnswer,
}: {
  sectionType: string;
  subItem: typeof quizSubItems.$inferSelect;
  userAnswer: string | null | undefined;
}): boolean {
  if (!userAnswer) return false;

  if (sectionType === "true_false") {
    const normalizedUser = normalizeBooleanAnswer(userAnswer);
    const normalizedCorrect = normalizeBooleanAnswer(subItem.correctAnswer);

    return (
      normalizedUser !== null && normalizedCorrect !== null && normalizedUser === normalizedCorrect
    );
  }

  if (sectionType === "short_answer") {
    return isShortAnswerCorrect(userAnswer, subItem.correctAnswer, subItem.acceptableAnswers);
  }

  return (
    String(userAnswer).trim().toUpperCase() ===
    String(subItem.correctAnswer ?? "")
      .trim()
      .toUpperCase()
  );
}
