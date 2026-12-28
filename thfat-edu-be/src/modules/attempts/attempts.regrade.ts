import { and, eq, inArray, sql } from "drizzle-orm";

import type { Database } from "../../db";
import { queryInChunks, type TBatchItem } from "../../db/batch";
import { examAnswers, examAttempts } from "../../db/schema";
import type { TRekeyedQuestion } from "../quizzes/quiz-structure-patcher";
import { gradeQuestion, type TGradedAnswerRow } from "./attempts.grading";

/** D1 cho 100 tham số mỗi câu lệnh; chừa chỗ cho các tham số ngoài danh sách id. */
const IDS_PER_STATEMENT = 90;

type TStoredAnswer = typeof examAnswers.$inferSelect;

type TChangedAnswer = { id: string; attemptId: string; isCorrect: boolean; pointsEarned: string };

export type TRegradePlan = {
  statements: TBatchItem[];
  /** Số bài đã nộp có điểm một câu nào đó bị thay đổi. */
  regradedAttemptCount: number;
};

function chunk<TItem>(items: TItem[]): TItem[][] {
  return Array.from({ length: Math.ceil(items.length / IDS_PER_STATEMENT) }, (_, index) =>
    items.slice(index * IDS_PER_STATEMENT, (index + 1) * IDS_PER_STATEMENT),
  );
}

function regradeAttemptQuestion(
  question: TRekeyedQuestion,
  answers: TStoredAnswer[],
): TChangedAnswer[] {
  const attemptId = answers[0]?.attemptId ?? "";
  const { rows } = gradeQuestion({
    attemptId,
    sectionType: question.sectionType,
    subItems: question.subItems,
    answerMap: new Map(answers.map((answer) => [answer.subItemId, answer.selectedAnswer])),
  });
  const graded = new Map<string, TGradedAnswerRow>(rows.map((row) => [row.subItemId, row]));

  return answers.flatMap((answer) => {
    const row = graded.get(answer.subItemId);

    if (
      !row ||
      (answer.isCorrect === row.isCorrect &&
        Number(answer.pointsEarned) === Number(row.pointsEarned))
    ) {
      return [];
    }

    return [{ id: answer.id, attemptId, isCorrect: row.isCorrect, pointsEarned: row.pointsEarned }];
  });
}

async function loadChangedAnswers({
  database,
  quizId,
  question,
}: {
  database: Database;
  quizId: string;
  question: TRekeyedQuestion;
}): Promise<TChangedAnswer[]> {
  const answers = await queryInChunks({
    ids: question.subItems.map((subItem) => subItem.id),
    extraParameters: 2,
    run: (ids) =>
      database
        .select({ answer: examAnswers })
        .from(examAnswers)
        .innerJoin(examAttempts, eq(examAttempts.id, examAnswers.attemptId))
        .where(
          and(
            eq(examAttempts.quizId, quizId),
            eq(examAttempts.status, "submitted"),
            inArray(examAnswers.subItemId, ids),
          ),
        ),
  });
  const byAttempt = new Map<string, TStoredAnswer[]>();

  for (const { answer } of answers) {
    byAttempt.set(answer.attemptId, [...(byAttempt.get(answer.attemptId) ?? []), answer]);
  }

  return [...byAttempt.values()].flatMap((rows) => regradeAttemptQuestion(question, rows));
}

/** Gộp các câu trả lời có cùng kết quả vào một câu `UPDATE` để số lệnh không tăng theo số bài. */
function buildAnswerUpdates(database: Database, changes: TChangedAnswer[]): TBatchItem[] {
  const groups = new Map<string, TChangedAnswer[]>();

  for (const change of changes) {
    const key = `${change.isCorrect}|${change.pointsEarned}`;
    groups.set(key, [...(groups.get(key) ?? []), change]);
  }

  return [...groups.values()].flatMap((group) =>
    chunk(group.map((change) => change.id)).map((ids) =>
      database
        .update(examAnswers)
        .set({
          isCorrect: group[0]?.isCorrect ?? false,
          pointsEarned: group[0]?.pointsEarned ?? "0.00",
          updatedAt: new Date(),
        })
        .where(inArray(examAnswers.id, ids)),
    ),
  );
}

/**
 * Các câu lệnh chấm lại bài đã nộp theo đáp án mới. Chạy chung một batch với câu lệnh sửa đề: điểm
 * tổng được cộng lại từ điểm từng ý sau khi các `UPDATE` trước đó đã ghi.
 */
export async function buildRegradePlan({
  database,
  quizId,
  questions,
  totalPoints,
}: {
  database: Database;
  quizId: string;
  questions: TRekeyedQuestion[];
  totalPoints: string;
}): Promise<TRegradePlan> {
  const perQuestion = await Promise.all(
    questions.map((question) => loadChangedAnswers({ database, quizId, question })),
  );
  const changes = perQuestion.flat();
  const attemptIds = [...new Set(changes.map((change) => change.attemptId))];
  const maxPoints = Number(totalPoints);
  const sum = sql`(select coalesce(sum(${examAnswers.pointsEarned}), 0) from ${examAnswers} where ${examAnswers.attemptId} = ${examAttempts}.id)`;
  const score = maxPoints > 0 ? sql`min(${maxPoints}, ${sum})` : sum;

  return {
    statements: [
      ...buildAnswerUpdates(database, changes),
      ...chunk(attemptIds).map((ids) =>
        database
          .update(examAttempts)
          .set({ score: sql`${score}` })
          .where(inArray(examAttempts.id, ids)),
      ),
    ],
    regradedAttemptCount: attemptIds.length,
  };
}
