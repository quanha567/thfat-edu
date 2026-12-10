import { beforeEach, describe, expect, it } from "bun:test";

import { eq } from "drizzle-orm";

import type { Database } from "../../db";
import { createMemoryDatabase } from "../../db/memory";
import {
  examAnswers,
  examAttempts,
  quizQuestions,
  quizSections,
  quizSubItems,
  quizzes,
  users,
} from "../../db/schema";
import { AttemptsService } from "./attempts.service";

type TSectionType = "true_false" | "matching" | "group_mcq" | "short_answer";

let database: Database;
let service: AttemptsService;

/**
 * Dựng một đề mà `points` lưu ở tiểu mục cố tình sai (0.25), để chứng minh chấm theo quy tắc cố
 * định.
 */
async function seedQuiz(): Promise<{ quizId: string; subItems: Record<TSectionType, string[]> }> {
  const quizId = crypto.randomUUID();
  const subItems: Record<TSectionType, string[]> = {
    true_false: [],
    matching: [],
    group_mcq: [],
    short_answer: [],
  };
  const types: Array<[TSectionType, number, string]> = [
    ["true_false", 4, "true"],
    ["matching", 4, "A"],
    ["group_mcq", 2, "A"],
    ["short_answer", 1, "12"],
  ];

  await database
    .insert(quizzes)
    .values({ id: quizId, code: `G-${quizId.slice(0, 4)}`, title: "Đề chấm điểm" });

  for (const [index, [sectionType, count, correct]] of types.entries()) {
    const sectionId = crypto.randomUUID();
    const questionId = crypto.randomUUID();

    await database
      .insert(quizSections)
      .values({ id: sectionId, quizId, sectionType, title: sectionType, orderIndex: index });
    await database
      .insert(quizQuestions)
      .values({ id: questionId, sectionId, contextContent: "Câu", orderIndex: 0 });

    for (let item = 0; item < count; item++) {
      const id = crypto.randomUUID();

      subItems[sectionType].push(id);
      await database.insert(quizSubItems).values({
        id,
        questionId,
        label: String(item + 1),
        content: "Nội dung",
        correctAnswer: correct,
        points: "0.25",
        orderIndex: item,
      });
    }
  }

  return { quizId, subItems };
}

async function submit({
  quizId,
  answers,
}: {
  quizId: string;
  answers: Record<string, string>;
}): Promise<string> {
  const userId = crypto.randomUUID();
  const attemptId = crypto.randomUUID();

  await database
    .insert(users)
    .values({ id: userId, email: `${userId}@example.com`, fullName: "HS", role: "student" });
  await database.insert(examAttempts).values({ id: attemptId, quizId, userId });
  await database.insert(examAnswers).values(
    Object.entries(answers).map(([subItemId, selectedAnswer]) => ({
      attemptId,
      subItemId,
      selectedAnswer,
    })),
  );

  const result = await service.submitAndGradeAttempt(attemptId, userId);

  return result.score;
}

beforeEach(async () => {
  database = createMemoryDatabase().db as unknown as Database;
  service = new AttemptsService(database);
});

describe("chấm điểm bài thi theo quy tắc cố định", () => {
  it("Đúng/Sai 3/4 ý đúng = 3đ dù points lưu ở tiểu mục khác", async () => {
    const { quizId, subItems } = await seedQuiz();
    const [a, b, c, d] = subItems.true_false;
    const score = await submit({
      quizId,
      answers: { [a ?? ""]: "true", [b ?? ""]: "true", [c ?? ""]: "true", [d ?? ""]: "false" },
    });

    expect(score).toBe("3.00");
  });

  it("Đúng/Sai 4/4 = 6đ; Ghép hợp 1.5đ/ý; MCQ và Trả lời ngắn 6đ/câu", async () => {
    const { quizId, subItems } = await seedQuiz();
    const answers: Record<string, string> = {};

    for (const id of subItems.true_false) answers[id] = "true"; // 6
    for (const id of subItems.matching.slice(0, 2)) answers[id] = "A"; // 3
    for (const id of subItems.group_mcq) answers[id] = "A"; // 12
    for (const id of subItems.short_answer) answers[id] = "12"; // 6

    expect(await submit({ quizId, answers })).toBe("27.00");
  });

  it("ghi điểm từng dòng đáp án khớp tổng điểm", async () => {
    const { quizId, subItems } = await seedQuiz();
    const [mcqId] = subItems.group_mcq;

    await submit({ quizId, answers: { [mcqId ?? ""]: "A" } });
    const rows = await database
      .select()
      .from(examAnswers)
      .where(eq(examAnswers.subItemId, mcqId ?? ""));

    expect(rows[0]?.pointsEarned).toBe("6.00");
  });
});
