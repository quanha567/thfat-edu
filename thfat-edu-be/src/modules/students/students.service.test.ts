import { beforeEach, describe, expect, it } from "bun:test";

import type { Database } from "../../db";
import { createMemoryDatabase } from "../../db/memory";
import { examAttempts, quizzes, users } from "../../db/schema";
import { NotFoundError } from "../../middlewares/error-handler";
import { ProgressService } from "../progress";
import { SettingsService } from "../settings";
import { StudentsService } from "./students.service";

let database: Database;
let service: StudentsService;

async function seedUser(role: "student" | "teacher" = "student"): Promise<string> {
  const id = crypto.randomUUID();

  await database
    .insert(users)
    .values({ id, email: `${id}@example.com`, fullName: "Người dùng", role });

  return id;
}

type TQuizSeed = { code: string; title?: string; showScoreImmediately?: boolean };

async function seedQuiz({ code, title, showScoreImmediately }: TQuizSeed): Promise<string> {
  const id = crypto.randomUUID();

  await database.insert(quizzes).values({
    id,
    code,
    title: title ?? `Đề ${code}`,
    status: "published",
    showScoreImmediately: showScoreImmediately ?? null,
  });

  return id;
}

type TAttemptSeed = {
  quizId: string;
  userId: string;
  startedAt: string;
  status?: "submitted" | "abandoned" | "in_progress";
  totalAnswered?: number;
};

async function seedAttempt(seed: TAttemptSeed): Promise<string> {
  const id = crypto.randomUUID();
  const status = seed.status ?? "submitted";
  const startedAt = new Date(seed.startedAt);
  const isSubmitted = status === "submitted";

  await database.insert(examAttempts).values({
    id,
    quizId: seed.quizId,
    userId: seed.userId,
    status,
    startedAt,
    submittedAt: isSubmitted ? new Date(startedAt.getTime() + 30 * 60 * 1000) : null,
    score: isSubmitted ? "80.00" : null,
    totalAnswered: seed.totalAnswered ?? (isSubmitted ? 5 : 0),
  });

  return id;
}

beforeEach(() => {
  database = createMemoryDatabase().db as unknown as Database;
  service = new StudentsService(
    database,
    new ProgressService(database, new SettingsService(database)),
  );
});

describe("StudentsService.getProgress", () => {
  it("shows scores that are not released to the student", async () => {
    const userId = await seedUser();
    const quizId = await seedQuiz({ code: "VSAT-0001", showScoreImmediately: false });

    await seedAttempt({ quizId, userId, startedAt: "2026-12-01T05:00:00Z" });

    const result = await service.getProgress({ studentId: userId });

    expect(result.trend[0]).toMatchObject({ scoreVisible: true, score: 80 });
  });

  it("rejects an id that is not a student", async () => {
    const teacherId = await seedUser("teacher");

    expect(service.getProgress({ studentId: teacherId })).rejects.toThrow(NotFoundError);
    expect(service.getProgress({ studentId: crypto.randomUUID() })).rejects.toThrow(NotFoundError);
  });
});

describe("StudentsService.listAttempts", () => {
  it("lists every attempt of the student only, newest first", async () => {
    const userId = await seedUser();
    const otherId = await seedUser();
    const quizId = await seedQuiz({ code: "VSAT-0001", showScoreImmediately: false });

    await seedAttempt({ quizId, userId, startedAt: "2026-12-01T05:00:00Z", totalAnswered: 0 });
    await seedAttempt({ quizId, userId, startedAt: "2026-12-02T05:00:00Z", status: "abandoned" });
    await seedAttempt({ quizId, userId, startedAt: "2026-12-03T05:00:00Z", status: "in_progress" });
    await seedAttempt({ quizId, userId: otherId, startedAt: "2026-12-04T05:00:00Z" });

    const result = await service.listAttempts({ studentId: userId, query: {} });

    expect(result).toMatchObject({ total: 3, page: 1, limit: 10 });
    expect(result.items.map((item) => item.status)).toEqual([
      "in_progress",
      "abandoned",
      "submitted",
    ]);
    expect(result.items[0]).toMatchObject({
      score: null,
      submittedAt: null,
      durationSeconds: null,
    });
    expect(result.items[2]).toMatchObject({
      code: "VSAT-0001",
      score: 80,
      durationSeconds: 1800,
      totalAnswered: 0,
    });
  });

  it("paginates and searches by quiz code or title", async () => {
    const userId = await seedUser();
    const esterId = await seedQuiz({ code: "VSAT-0001", title: "Este và lipit" });
    const ironId = await seedQuiz({ code: "VSAT-0002", title: "Sắt" });

    await seedAttempt({ quizId: esterId, userId, startedAt: "2026-12-01T05:00:00Z" });
    await seedAttempt({ quizId: ironId, userId, startedAt: "2026-12-02T05:00:00Z" });

    const secondPage = await service.listAttempts({
      studentId: userId,
      query: { page: 2, limit: 1 },
    });
    const byTitle = await service.listAttempts({ studentId: userId, query: { search: "este" } });
    const byCode = await service.listAttempts({ studentId: userId, query: { search: "0002" } });

    expect(secondPage).toMatchObject({ total: 2, items: [{ code: "VSAT-0001" }] });
    expect(byTitle.items.map((item) => item.code)).toEqual(["VSAT-0001"]);
    expect(byCode.items.map((item) => item.code)).toEqual(["VSAT-0002"]);
  });

  it("rejects an id that is not a student", async () => {
    const teacherId = await seedUser("teacher");

    expect(service.listAttempts({ studentId: teacherId, query: {} })).rejects.toThrow(
      NotFoundError,
    );
  });
});
