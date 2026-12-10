import { beforeEach, describe, expect, it } from "bun:test";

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
import { SettingsService } from "../settings";
import {
  ACTIVITY_WEEKS,
  buildActivity,
  pickRepresentativeAttempt,
  ProgressService,
  toVietnamDayNumber,
} from "./progress.service";

let database: Database;
let service: ProgressService;

// 2026-12-06 là chủ nhật; tuần hiện tại bắt đầu thứ 2 2026-11-30.
const NOW = new Date("2026-12-06T05:00:00Z");

async function seedUser(): Promise<string> {
  const id = crypto.randomUUID();

  await database.insert(users).values({
    id,
    email: `${id}@example.com`,
    fullName: "Học sinh",
    role: "student",
  });

  return id;
}

type TQuizSeed = {
  code: string;
  status?: "draft" | "published" | "archived";
  deleted?: boolean;
  showScoreImmediately?: boolean;
  scorePolicy?: "highest" | "latest";
  /** Mỗi phần: loại + điểm của từng câu con. */
  sections?: Array<{
    type: "true_false" | "group_mcq" | "matching" | "short_answer";
    points: string[];
  }>;
};

async function seedQuiz(options: TQuizSeed): Promise<{ quizId: string; subItemIds: string[][] }> {
  const quizId = crypto.randomUUID();

  await database.insert(quizzes).values({
    id: quizId,
    code: options.code,
    title: `Đề ${options.code}`,
    status: options.status ?? "published",
    deletedAt: options.deleted ? new Date() : null,
    showScoreImmediately: options.showScoreImmediately ?? null,
    scorePolicy: options.scorePolicy ?? null,
  });

  const subItemIds: string[][] = [];

  for (const [index, section] of (options.sections ?? []).entries()) {
    const sectionId = crypto.randomUUID();
    const questionId = crypto.randomUUID();

    await database.insert(quizSections).values({
      id: sectionId,
      quizId,
      sectionType: section.type,
      title: `Phần ${index + 1}`,
      orderIndex: index,
    });
    await database.insert(quizQuestions).values({
      id: questionId,
      sectionId,
      orderIndex: 0,
      contextContent: "",
    });

    const ids: string[] = [];

    for (const [itemIndex, points] of section.points.entries()) {
      const id = crypto.randomUUID();

      await database.insert(quizSubItems).values({
        id,
        questionId,
        orderIndex: itemIndex,
        label: String(itemIndex + 1),
        content: "",
        points,
      });
      ids.push(id);
    }

    subItemIds.push(ids);
  }

  return { quizId, subItemIds };
}

type TAttemptSeed = {
  quizId: string;
  userId: string;
  submittedAt: string;
  score?: string;
  status?: "submitted" | "abandoned" | "in_progress";
  totalAnswered?: number;
};

async function seedAttempt(seed: TAttemptSeed): Promise<string> {
  const id = crypto.randomUUID();
  const submittedAt = new Date(seed.submittedAt);

  await database.insert(examAttempts).values({
    id,
    quizId: seed.quizId,
    userId: seed.userId,
    status: seed.status ?? "submitted",
    score: seed.score ?? "10.00",
    totalAnswered: seed.totalAnswered ?? 5,
    startedAt: new Date(submittedAt.getTime() - 30 * 60 * 1000),
    submittedAt,
  });

  return id;
}

beforeEach(() => {
  database = createMemoryDatabase().db as unknown as Database;
  service = new ProgressService(database, new SettingsService(database));
});

describe("toVietnamDayNumber", () => {
  it("puts 23:30 and 00:30 Vietnam time on different days", () => {
    // 16:30Z = 23:30 giờ VN; 17:30Z = 00:30 hôm sau giờ VN.
    const lateNight = toVietnamDayNumber(new Date("2026-12-01T16:30:00Z"));
    const afterMidnight = toVietnamDayNumber(new Date("2026-12-01T17:30:00Z"));

    expect(afterMidnight - lateNight).toBe(1);
  });
});

describe("buildActivity", () => {
  it("returns 26 Monday-to-Sunday weeks ending in the current week", () => {
    const activity = buildActivity({ submittedAts: [], now: NOW });

    expect(activity.weeks).toHaveLength(ACTIVITY_WEEKS);
    expect(activity.weeks.every((week) => week.length === 7)).toBe(true);
    // Tuần cuối bắt đầu 2026-11-30; tuần đầu lùi 25 tuần.
    expect(activity.startDate).toBe("2026-06-08");
  });

  it("counts every submission on its Vietnam-time day", () => {
    const activity = buildActivity({
      submittedAts: [
        new Date("2026-12-01T16:30:00Z"), // thứ 3 23:30 VN
        new Date("2026-12-01T17:30:00Z"), // thứ 4 00:30 VN
        new Date("2026-12-01T18:00:00Z"), // thứ 4 01:00 VN
      ],
      now: NOW,
    });
    const lastWeek = activity.weeks[ACTIVITY_WEEKS - 1];

    expect(lastWeek?.[1]).toBe(1);
    expect(lastWeek?.[2]).toBe(2);
  });

  it("ignores submissions before the window", () => {
    const activity = buildActivity({ submittedAts: [new Date("2026-01-05T05:00:00Z")], now: NOW });

    expect(activity.weeks.flat().reduce((sum, value) => sum + value, 0)).toBe(0);
  });
});

describe("pickRepresentativeAttempt", () => {
  const attempts = [
    { id: "a", score: 90, submittedAt: new Date("2026-12-01T05:00:00Z") },
    { id: "b", score: 120, submittedAt: new Date("2026-12-02T05:00:00Z") },
    { id: "c", score: 100, submittedAt: new Date("2026-12-03T05:00:00Z") },
  ];

  it("picks the highest score for the highest policy", () => {
    expect(pickRepresentativeAttempt({ attempts, policy: "highest" })?.id).toBe("b");
  });

  it("picks the most recent attempt for the latest policy", () => {
    expect(pickRepresentativeAttempt({ attempts, policy: "latest" })?.id).toBe("c");
  });

  it("returns null when there are no attempts", () => {
    expect(pickRepresentativeAttempt({ attempts: [], policy: "highest" })).toBeNull();
  });
});

describe("ProgressService.getProgress", () => {
  it("returns an empty result for a student without attempts", async () => {
    const userId = await seedUser();

    const result = await service.getProgress({ userId, now: NOW });

    expect(result.trend).toEqual([]);
    expect(result.summary).toEqual({ examCount: 0, activeDays: 0 });
  });

  it("ignores abandoned, in-progress, empty and other users' attempts", async () => {
    const userId = await seedUser();
    const otherId = await seedUser();
    const { quizId } = await seedQuiz({ code: "VSAT-0001" });

    await seedAttempt({ quizId, userId, submittedAt: "2026-12-01T05:00:00Z", status: "abandoned" });
    await seedAttempt({
      quizId,
      userId,
      submittedAt: "2026-12-01T05:00:00Z",
      status: "in_progress",
    });
    await seedAttempt({ quizId, userId, submittedAt: "2026-12-01T05:00:00Z", totalAnswered: 0 });
    await seedAttempt({ quizId, userId: otherId, submittedAt: "2026-12-01T05:00:00Z" });

    const result = await service.getProgress({ userId, now: NOW });

    expect(result.trend).toEqual([]);
    expect(result.summary).toEqual({ examCount: 0, activeDays: 0 });
  });

  it("ignores draft and deleted quizzes", async () => {
    const userId = await seedUser();
    const draft = await seedQuiz({ code: "VSAT-0001", status: "draft" });
    const deleted = await seedQuiz({ code: "VSAT-0002", deleted: true });

    await seedAttempt({ quizId: draft.quizId, userId, submittedAt: "2026-12-01T05:00:00Z" });
    await seedAttempt({ quizId: deleted.quizId, userId, submittedAt: "2026-12-01T05:00:00Z" });

    const result = await service.getProgress({ userId, now: NOW });

    expect(result.summary.examCount).toBe(0);
  });

  it("makes one trend point per quiz using the global score policy", async () => {
    const userId = await seedUser();
    const { quizId } = await seedQuiz({ code: "VSAT-0001" });

    await seedAttempt({ quizId, userId, submittedAt: "2026-12-01T05:00:00Z", score: "120.00" });
    await seedAttempt({ quizId, userId, submittedAt: "2026-12-02T05:00:00Z", score: "90.00" });

    const result = await service.getProgress({ userId, now: NOW });

    expect(result.trend).toHaveLength(1);
    expect(result.trend[0]?.score).toBe(120);
    expect(result.summary.examCount).toBe(1);
    // Heatmap vẫn đếm cả hai lượt (hai ngày khác nhau).
    expect(result.summary.activeDays).toBe(2);
  });

  it("lets a quiz override win over the global score policy", async () => {
    const userId = await seedUser();
    const { quizId } = await seedQuiz({ code: "VSAT-0001", scorePolicy: "latest" });

    await seedAttempt({ quizId, userId, submittedAt: "2026-12-01T05:00:00Z", score: "120.00" });
    await seedAttempt({ quizId, userId, submittedAt: "2026-12-02T05:00:00Z", score: "90.00" });

    const result = await service.getProgress({ userId, now: NOW });

    expect(result.trend[0]?.score).toBe(90);
  });

  it("returns at most the 10 most recent quizzes, oldest first", async () => {
    const userId = await seedUser();

    for (let index = 1; index <= 12; index += 1) {
      const { quizId } = await seedQuiz({ code: `VSAT-${String(index).padStart(4, "0")}` });
      const day = String(index).padStart(2, "0");

      await seedAttempt({ quizId, userId, submittedAt: `2026-11-${day}T05:00:00Z` });
    }

    const result = await service.getProgress({ userId, now: NOW });

    expect(result.trend).toHaveLength(10);
    expect(result.trend[0]?.code).toBe("VSAT-0003");
    expect(result.trend[9]?.code).toBe("VSAT-0012");
    expect(result.summary.examCount).toBe(12);
  });

  it("hides score and parts when the score is not released", async () => {
    const userId = await seedUser();
    const { quizId } = await seedQuiz({
      code: "VSAT-0001",
      showScoreImmediately: false,
      sections: [{ type: "true_false", points: ["1.50", "1.50", "1.50", "1.50"] }],
    });

    await seedAttempt({ quizId, userId, submittedAt: "2026-12-01T05:00:00Z", score: "100.00" });

    const result = await service.getProgress({ userId, now: NOW });

    expect(result.trend[0]).toMatchObject({ scoreVisible: false, score: null, parts: [] });
    expect(result.summary.activeDays).toBe(1);
  });

  it("sums earned and max points per section type", async () => {
    const userId = await seedUser();
    const { quizId, subItemIds } = await seedQuiz({
      code: "VSAT-0001",
      sections: [
        { type: "true_false", points: ["1.50", "1.50", "1.50", "1.50"] },
        { type: "short_answer", points: ["6.00"] },
      ],
    });
    const attemptId = await seedAttempt({
      quizId,
      userId,
      submittedAt: "2026-12-01T05:00:00Z",
      score: "9.00",
    });
    const [trueFalse, shortAnswer] = subItemIds;

    await database.insert(examAnswers).values([
      { attemptId, subItemId: trueFalse?.[0] ?? "", pointsEarned: "1.50" },
      { attemptId, subItemId: trueFalse?.[1] ?? "", pointsEarned: "1.50" },
      { attemptId, subItemId: shortAnswer?.[0] ?? "", pointsEarned: "6.00" },
    ]);

    const result = await service.getProgress({ userId, now: NOW });

    expect(result.trend[0]?.parts).toEqual([
      { sectionType: "true_false", earned: 3, max: 6 },
      { sectionType: "short_answer", earned: 6, max: 6 },
    ]);
  });
});
