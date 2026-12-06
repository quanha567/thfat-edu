import { beforeEach, describe, expect, it } from "bun:test";

import type { Database } from "../../db";
import { createMemoryDatabase } from "../../db/memory";
import { examAttempts, quizzes, studentProfiles, users } from "../../db/schema";
import { abbreviateFullName, LeaderboardService } from "./leaderboard.service";

type TAttemptSeed = {
  quizId: string;
  userId: string;
  score: string;
  seconds: number;
  totalAnswered?: number;
};

let database: Database;
let service: LeaderboardService;

async function seedUser(options: {
  name: string;
  role?: "student" | "teacher";
  isActive?: boolean;
}): Promise<string> {
  const id = crypto.randomUUID();

  await database.insert(users).values({
    id,
    email: `${id}@example.com`,
    fullName: options.name,
    role: options.role ?? "student",
    isActive: options.isActive ?? true,
  });
  await database.insert(studentProfiles).values({ userId: id, schoolName: "THPT Chuyen" });

  return id;
}

async function seedQuiz(options: {
  code: string;
  status?: "draft" | "published" | "archived";
  deleted?: boolean;
  createdAt?: Date;
}): Promise<string> {
  const id = crypto.randomUUID();

  await database.insert(quizzes).values({
    id,
    code: options.code,
    title: `Đề ${options.code}`,
    status: options.status ?? "published",
    deletedAt: options.deleted ? new Date() : null,
    createdAt: options.createdAt,
  });

  return id;
}

async function seedAttempt(seed: TAttemptSeed): Promise<void> {
  const startedAt = new Date("2026-01-01T08:00:00Z");

  await database.insert(examAttempts).values({
    quizId: seed.quizId,
    userId: seed.userId,
    status: "submitted",
    score: seed.score,
    totalAnswered: seed.totalAnswered ?? 10,
    startedAt,
    submittedAt: new Date(startedAt.getTime() + seed.seconds * 1000),
  });
}

beforeEach(() => {
  database = createMemoryDatabase().db as unknown as Database;
  service = new LeaderboardService(database);
});

describe("LeaderboardService.getQuizLeaderboard", () => {
  it("ranks by score, then speed, keeping each student's best attempt", async () => {
    const quizId = await seedQuiz({ code: "VSAT-0001" });
    const fast = await seedUser({ name: "Fast" });
    const slow = await seedUser({ name: "Slow" });
    const low = await seedUser({ name: "Low" });

    await seedAttempt({ quizId, userId: slow, score: "100.00", seconds: 900 });
    await seedAttempt({ quizId, userId: fast, score: "100.00", seconds: 600 });
    await seedAttempt({ quizId, userId: fast, score: "40.00", seconds: 100 });
    await seedAttempt({ quizId, userId: low, score: "50.00", seconds: 100 });

    const res = await service.getQuizLeaderboard(quizId, {}, fast);

    expect(res.total).toBe(3);
    expect(res.items.map((item) => item.fullName)).toEqual(["Fast", "Slow", "Low"]);
    expect(res.items.map((item) => item.rank)).toEqual([1, 2, 3]);
    expect(res.items[0]).toMatchObject({
      totalScore: 100,
      totalDurationSeconds: 600,
      schoolName: "THPT Chuyen",
    });
  });

  it("excludes non-students, inactive users and empty attempts", async () => {
    const quizId = await seedQuiz({ code: "VSAT-0001" });
    const student = await seedUser({ name: "Student" });
    const teacher = await seedUser({ name: "Teacher", role: "teacher" });
    const inactive = await seedUser({ name: "Inactive", isActive: false });
    const empty = await seedUser({ name: "Empty" });

    for (const userId of [student, teacher, inactive]) {
      await seedAttempt({ quizId, userId, score: "80.00", seconds: 300 });
    }

    await seedAttempt({ quizId, userId: empty, score: "0.00", seconds: 300, totalAnswered: 0 });

    const res = await service.getQuizLeaderboard(quizId, {});

    expect(res.items.map((item) => item.fullName)).toEqual(["Student"]);
  });

  it("returns nothing for draft or deleted quizzes", async () => {
    const draft = await seedQuiz({ code: "VSAT-0001", status: "draft" });
    const deleted = await seedQuiz({ code: "VSAT-0002", deleted: true });
    const student = await seedUser({ name: "Student" });

    await seedAttempt({ quizId: draft, userId: student, score: "80.00", seconds: 300 });
    await seedAttempt({ quizId: deleted, userId: student, score: "80.00", seconds: 300 });

    expect((await service.getQuizLeaderboard(draft, {})).total).toBe(0);
    expect((await service.getQuizLeaderboard(deleted, {})).total).toBe(0);
  });

  it("paginates and returns myRank beyond the current page", async () => {
    const quizId = await seedQuiz({ code: "VSAT-0001" });
    const ids: string[] = [];

    for (let index = 0; index < 5; index++) {
      const id = await seedUser({ name: `S${index}` });

      ids.push(id);
      await seedAttempt({ quizId, userId: id, score: `${100 - index}.00`, seconds: 300 });
    }

    const lastPlace = ids[4] as string;
    const res = await service.getQuizLeaderboard(quizId, { page: 1, limit: 2 }, lastPlace);

    expect(res.total).toBe(5);
    expect(res.items).toHaveLength(2);
    expect(res.myRank).toMatchObject({ userId: lastPlace, rank: 5 });
  });

  it("clamps page size to 50", async () => {
    const quizId = await seedQuiz({ code: "VSAT-0001" });
    const res = await service.getQuizLeaderboard(quizId, { page: 0, limit: 999 });

    expect(res.page).toBe(1);
    expect(res.limit).toBe(50);
  });
});

describe("LeaderboardService.listQuizzes", () => {
  it("counts distinct participants and orders newest first", async () => {
    const older = await seedQuiz({ code: "VSAT-0001", createdAt: new Date("2026-01-01") });
    const newer = await seedQuiz({ code: "VSAT-0002", createdAt: new Date("2026-02-01") });
    const a = await seedUser({ name: "A" });
    const b = await seedUser({ name: "B" });

    await seedAttempt({ quizId: older, userId: a, score: "10.00", seconds: 60 });
    await seedAttempt({ quizId: older, userId: a, score: "20.00", seconds: 60 });
    await seedAttempt({ quizId: older, userId: b, score: "20.00", seconds: 60 });
    await seedAttempt({ quizId: newer, userId: a, score: "20.00", seconds: 60 });

    const res = await service.listQuizzes({});

    expect(res.total).toBe(2);
    expect(res.items.map((item) => [item.code, item.participantCount])).toEqual([
      ["VSAT-0002", 1],
      ["VSAT-0001", 2],
    ]);
  });

  it("skips quizzes without eligible participants", async () => {
    const draft = await seedQuiz({ code: "VSAT-0001", status: "draft" });
    await seedQuiz({ code: "VSAT-0002" });
    const student = await seedUser({ name: "A" });

    await seedAttempt({ quizId: draft, userId: student, score: "10.00", seconds: 60 });

    expect((await service.listQuizzes({})).total).toBe(0);
  });
});

describe("abbreviateFullName", () => {
  it("keeps first and last word and shortens middle words to an initial", () => {
    expect(abbreviateFullName("Nguyễn Thành Công")).toBe("Nguyễn T. Công");
    expect(abbreviateFullName("Nguyễn Thị Thu Hà")).toBe("Nguyễn T. T. Hà");
  });

  it("leaves one- and two-word names unchanged", () => {
    expect(abbreviateFullName("Khánh")).toBe("Khánh");
    expect(abbreviateFullName("Lê Khánh")).toBe("Lê Khánh");
  });

  it("collapses extra whitespace", () => {
    expect(abbreviateFullName("  Đức   Toàn  ")).toBe("Đức Toàn");
  });
});

describe("LeaderboardService guest privacy", () => {
  it("abbreviates names and hides the school for guests", async () => {
    const quizId = await seedQuiz({ code: "VSAT-0001" });
    const student = await seedUser({ name: "Nguyễn Thành Công" });

    await seedAttempt({ quizId, userId: student, score: "90.00", seconds: 300 });

    const res = await service.getQuizLeaderboard(quizId, {});

    expect(res.items[0]).toMatchObject({ fullName: "Nguyễn T. Công", schoolName: null });
  });

  it("shows full details to a signed-in user, including their own rank", async () => {
    const quizId = await seedQuiz({ code: "VSAT-0001" });
    const student = await seedUser({ name: "Nguyễn Thành Công" });

    await seedAttempt({ quizId, userId: student, score: "90.00", seconds: 300 });

    const res = await service.getQuizLeaderboard(quizId, {}, student);

    expect(res.items[0]).toMatchObject({
      fullName: "Nguyễn Thành Công",
      schoolName: "THPT Chuyen",
    });
    expect(res.myRank?.fullName).toBe("Nguyễn Thành Công");
  });
});
