import { beforeEach, describe, expect, it } from "bun:test";

import type { Database } from "../../db";
import { createMemoryDatabase } from "../../db/memory";
import { examAttempts, quizSubItems, quizzes, users } from "../../db/schema";
import { AnalyticsService } from "../analytics/analytics.service";
import type { TCreateQuizInput } from "./quizzes.model";
import { QuizzesService } from "./quizzes.service";

let database: Database;
let service: QuizzesService;

function buildSections(subItemCount: number): NonNullable<TCreateQuizInput["sections"]> {
  return [
    {
      sectionType: "true_false",
      title: "Phần 1",
      orderIndex: 1,
      questions: [
        {
          orderIndex: 1,
          contextContent: "Ngữ cảnh",
          subItems: Array.from({ length: subItemCount }, (_, index) => ({
            orderIndex: index + 1,
            label: String.fromCharCode(97 + (index % 26)),
            content: `Ý ${index}`,
            options: ["Đúng", "Sai"],
            correctAnswer: "Đúng",
            points: "1.00",
          })),
        },
      ],
    },
  ];
}

beforeEach(() => {
  database = createMemoryDatabase().db as unknown as Database;
  service = new QuizzesService(database);
});

describe("QuizzesService (SQLite)", () => {
  it("issues sequential quiz codes", async () => {
    const first = await service.createQuiz({ title: "Đề 1" });
    const second = await service.createQuiz({ title: "Đề 2" });

    expect(first.code).toBe("VSAT-0001");
    expect(second.code).toBe("VSAT-0002");
  });

  it("stores a large structure beyond the D1 100-parameter limit", async () => {
    const quiz = await service.createQuiz({ title: "Đề lớn", sections: buildSections(60) });
    const stored = await database.select().from(quizSubItems);
    const detail = await service.getQuizById(quiz.id);

    expect(stored).toHaveLength(60);
    expect(detail.sections).toHaveLength(1);
  });

  it("loads a quiz with more than 100 questions without exceeding D1's parameter limit", async () => {
    const [section] = buildSections(1);
    const [question] = section?.questions ?? [];
    const questions = Array.from({ length: 130 }, (_, index) => ({
      ...(question as NonNullable<typeof question>),
      orderIndex: index + 1,
    }));
    const quiz = await service.createQuiz({
      title: "Đề nhiều câu",
      sections: [{ ...(section as NonNullable<typeof section>), questions }],
    });

    const detail = await service.getQuizById(quiz.id);
    const [firstSection] = detail.sections as { questions: { orderIndex: number }[] }[];
    const loaded = firstSection?.questions ?? [];

    expect(loaded).toHaveLength(130);
    expect(loaded[0]?.orderIndex).toBe(1);
    expect(loaded[129]?.orderIndex).toBe(130);
  });

  it("lists 100 quizzes in one page with counts", async () => {
    for (let index = 0; index < 100; index += 1) {
      // oxlint-disable-next-line no-await-in-loop -- mã đề tăng tuần tự
      await service.createQuiz({ title: `Đề ${index}` });
    }

    const result = await service.listQuizzes({ page: 1, limit: 100 });

    expect(result.items).toHaveLength(100);
  });

  it("replaces the structure atomically on update", async () => {
    const quiz = await service.createQuiz({ title: "Đề", sections: buildSections(3) });

    await service.updateQuiz(quiz.id, { title: "Đề mới", sections: buildSections(2) });

    expect(await database.select().from(quizSubItems)).toHaveLength(2);
    expect((await database.select().from(quizzes))[0]?.title).toBe("Đề mới");
  });

  it("rolls back the whole batch when one statement fails", async () => {
    const sections = buildSections(2);
    const broken = [
      {
        ...sections[0],
        questions: [
          {
            ...(sections[0]?.questions[0] as NonNullable<unknown>),
            subItems: [{ orderIndex: 1, label: "a", content: "x", points: "1.00" }],
          },
        ],
      },
    ] as unknown as NonNullable<TCreateQuizInput["sections"]>;

    // sectionType không hợp lệ vi phạm CHECK, cả batch (gồm dòng quizzes) phải được hoàn tác.
    const invalid = [{ ...broken[0], sectionType: "bogus" }] as unknown as typeof broken;

    await expect(service.createQuiz({ title: "Hỏng", sections: invalid })).rejects.toThrow();
    expect(await database.select().from(quizzes)).toHaveLength(0);
  });
});

describe("AnalyticsService (SQLite)", () => {
  it("aggregates attempts into KPI, trends and score tiers", async () => {
    const userId = crypto.randomUUID();
    const quiz = await service.createQuiz({ title: "Đề", status: "published" });

    await database.insert(users).values({ id: userId, email: "a@example.com", fullName: "A" });
    await database.insert(examAttempts).values([
      { quizId: quiz.id, userId, status: "submitted", score: "120.00", totalAnswered: 5 },
      { quizId: quiz.id, userId, status: "in_progress" },
    ]);

    const result = await new AnalyticsService(database).getDashboardAnalytics({ timeRange: "7d" });

    expect(result.kpi.totalAttempts.value).toBe(2);
    expect(result.kpi.averageScore.value).toBe(120);
    expect(result.kpi.activeCandidates.value).toBe(1);
  });
});
