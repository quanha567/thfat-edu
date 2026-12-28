import { beforeEach, describe, expect, it } from "bun:test";

import { eq } from "drizzle-orm";

import type { Database } from "../../db";
import { createMemoryDatabase } from "../../db/memory";
import { examAnswers, examAttempts, users } from "../../db/schema";
import { AttemptsService } from "../attempts/attempts.service";
import type { SettingsService } from "../settings";
import { loadQuizStructure, type TQuizStructureSection } from "./quiz-structure";
import type { TCreateQuizInput, TQuizSectionInput } from "./quizzes.model";
import { QuizzesService } from "./quizzes.service";

const ADMIN = { id: "admin-1", role: "admin" };
const TEACHER = { id: "teacher-1", role: "teacher" };

const settingsService = {
  getExamSettings: async () => ({
    maxAttempts: 0,
    scorePolicy: "highest",
    cooldownMinutes: 0,
    showScoreImmediately: true,
  }),
} as unknown as SettingsService;

let database: Database;
let quizzesService: QuizzesService;
let attemptsService: AttemptsService;

const SECTIONS: NonNullable<TCreateQuizInput["sections"]> = [
  {
    sectionType: "true_false",
    title: "Phần 1",
    orderIndex: 0,
    questions: [
      {
        orderIndex: 0,
        contextContent: "Ngữ cảnh",
        subItems: ["a", "b", "c", "d"].map((label, index) => ({
          orderIndex: index,
          label,
          content: `Ý ${label}`,
          correctAnswer: "Đúng",
          points: "1.50",
        })),
      },
    ],
  },
  {
    sectionType: "short_answer",
    title: "Phần 4",
    orderIndex: 1,
    questions: [
      {
        orderIndex: 0,
        contextContent: "Tính",
        subItems: [{ orderIndex: 0, label: "1", content: "", correctAnswer: "5", points: "6.00" }],
      },
    ],
  },
];

beforeEach(async () => {
  database = createMemoryDatabase().db as unknown as Database;
  quizzesService = new QuizzesService(database);
  attemptsService = new AttemptsService(database, settingsService);

  await database.insert(users).values(
    ["s1", "s2"].map((id) => ({
      id,
      email: `${id}@example.test`,
      fullName: id,
      role: "student" as const,
      firebaseUid: id,
    })),
  );
});

/** Cấu trúc đề đúng như editor gửi lại: giữ nguyên mọi id. */
function toInput(sections: TQuizStructureSection[]): TQuizSectionInput[] {
  return structuredClone(sections) as unknown as TQuizSectionInput[];
}

async function createPublishedQuiz() {
  const quiz = await quizzesService.createQuiz({
    title: "Đề",
    status: "published",
    sections: SECTIONS,
  });

  return { quiz, sections: await loadQuizStructure(database, quiz.id) };
}

/** Học sinh trả lời "Đúng" cho 3 ý đầu, "Sai" cho ý d, và "7" cho câu trả lời ngắn. */
async function takeExam(options: {
  quizId: string;
  userId: string;
  sections: TQuizStructureSection[];
  submit: boolean;
}) {
  const { quizId, userId, sections, submit } = options;
  const room = await attemptsService.startOrResumeAttempt(quizId, userId);
  const trueFalse = sections[0]?.questions[0]?.subItems ?? [];
  const short = sections[1]?.questions[0]?.subItems ?? [];

  await attemptsService.syncAnswers(room.attempt.id, userId, [
    ...trueFalse.map((item, index) => ({
      subItemId: item.id,
      selectedAnswer: index === 3 ? "Sai" : "Đúng",
    })),
    ...short.map((item) => ({ subItemId: item.id, selectedAnswer: "7" })),
  ]);

  if (submit) {
    await attemptsService.submitAndGradeAttempt(room.attempt.id, userId);
  }

  return room.attempt.id;
}

async function readScore(attemptId: string) {
  const [attempt] = await database
    .select()
    .from(examAttempts)
    .where(eq(examAttempts.id, attemptId));

  return attempt?.score ?? null;
}

describe("sửa đề đã có người thi", () => {
  it("sửa chữ giữ nguyên id, câu trả lời và điểm", async () => {
    const { quiz, sections } = await createPublishedQuiz();
    const attemptId = await takeExam({ quizId: quiz.id, userId: "s1", sections, submit: true });
    const input = toInput(sections);
    const question = input[0]?.questions[0];

    if (question) {
      question.contextContent = "Ngữ cảnh đã sửa";
    }

    await quizzesService.updateQuiz(quiz.id, { sections: input }, TEACHER);

    const stored = await loadQuizStructure(database, quiz.id);
    const answers = await database.select().from(examAnswers);

    expect(stored[0]?.questions[0]?.id).toBe(sections[0]?.questions[0]?.id);
    expect(stored[0]?.questions[0]?.contextContent).toBe("Ngữ cảnh đã sửa");
    expect(answers).toHaveLength(5);
    expect(await readScore(attemptId)).toBe("3.00");
  });

  it("đổi đáp án thì chấm lại bài đã nộp, cả tăng lẫn giảm", async () => {
    const { quiz, sections } = await createPublishedQuiz();
    const attemptId = await takeExam({ quizId: quiz.id, userId: "s1", sections, submit: true });
    const input = toInput(sections);
    const trueFalseD = input[0]?.questions[0]?.subItems[3];
    const short = input[1]?.questions[0]?.subItems[0];

    if (trueFalseD && short) {
      trueFalseD.correctAnswer = "Sai";
      short.acceptableAnswers = ["7"];
    }

    await quizzesService.updateQuiz(quiz.id, { sections: input }, ADMIN);
    expect(await readScore(attemptId)).toBe("12.00");

    const lowered = toInput(await loadQuizStructure(database, quiz.id));

    for (const item of lowered[0]?.questions[0]?.subItems ?? []) {
      item.correctAnswer = "Sai";
    }

    await quizzesService.updateQuiz(quiz.id, { sections: lowered }, ADMIN);
    expect(await readScore(attemptId)).toBe("7.00");
  });

  it("điểm chấm lại không vượt tổng điểm của đề", async () => {
    const { quiz, sections } = await createPublishedQuiz();
    const attemptId = await takeExam({ quizId: quiz.id, userId: "s1", sections, submit: true });
    const input = toInput(sections);
    const short = input[1]?.questions[0]?.subItems[0];

    if (short) {
      short.correctAnswer = "7";
    }

    await quizzesService.updateQuiz(quiz.id, { sections: input, totalPoints: "5.00" }, ADMIN);

    expect(await readScore(attemptId)).toBe("5.00");
  });

  it("bài đang làm dở không bị chấm, khi nộp thì theo đáp án mới", async () => {
    const { quiz, sections } = await createPublishedQuiz();
    const attemptId = await takeExam({ quizId: quiz.id, userId: "s2", sections, submit: false });
    const input = toInput(sections);
    const short = input[1]?.questions[0]?.subItems[0];

    if (short) {
      short.correctAnswer = "7";
    }

    await quizzesService.updateQuiz(quiz.id, { sections: input }, ADMIN);
    expect(await readScore(attemptId)).toBeNull();

    await attemptsService.submitAndGradeAttempt(attemptId, "s2");
    expect(await readScore(attemptId)).toBe("9.00");
  });

  it("giáo viên không được đổi đáp án", async () => {
    const { quiz, sections } = await createPublishedQuiz();
    await takeExam({ quizId: quiz.id, userId: "s1", sections, submit: true });
    const input = toInput(sections);
    const short = input[1]?.questions[0]?.subItems[0];

    if (short) {
      short.correctAnswer = "7";
    }

    await expect(quizzesService.updateQuiz(quiz.id, { sections: input }, TEACHER)).rejects.toThrow(
      "quản trị viên",
    );
  });

  it("không cho thêm hoặc xoá ý", async () => {
    const { quiz, sections } = await createPublishedQuiz();
    await takeExam({ quizId: quiz.id, userId: "s1", sections, submit: true });
    const input = toInput(sections);
    input[0]?.questions[0]?.subItems.pop();

    await expect(quizzesService.updateQuiz(quiz.id, { sections: input }, ADMIN)).rejects.toThrow(
      "không thể thêm, xoá",
    );
  });

  it("chi tiết đề cho biết số bài đã nộp", async () => {
    const { quiz, sections } = await createPublishedQuiz();
    await takeExam({ quizId: quiz.id, userId: "s1", sections, submit: true });
    await takeExam({ quizId: quiz.id, userId: "s2", sections, submit: false });

    expect(await quizzesService.getQuizById(quiz.id)).toMatchObject({
      hasAttempts: true,
      submittedAttemptCount: 1,
    });
  });
});
