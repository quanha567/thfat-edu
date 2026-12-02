import { beforeEach, describe, expect, it } from "bun:test";

import { eq } from "drizzle-orm";

import type { Database } from "../../db";
import { createMemoryDatabase } from "../../db/memory";
import { examAttempts, quizzes, users } from "../../db/schema";
import { AttemptsService } from "./attempts.service";

let database: Database;
let service: AttemptsService;

async function seedAttempt({
  quizId,
  userId,
  startedAt,
}: {
  quizId: string;
  userId: string;
  startedAt: Date;
}): Promise<string> {
  const id = crypto.randomUUID();

  await database
    .insert(examAttempts)
    .values({ id, quizId, userId, status: "in_progress", startedAt });

  return id;
}

beforeEach(() => {
  database = createMemoryDatabase().db as unknown as Database;
  service = new AttemptsService(database);
});

describe("AttemptsService.submitExpiredAttempts (SQLite)", () => {
  it("submits only attempts past duration plus grace", async () => {
    const userA = crypto.randomUUID();
    const userB = crypto.randomUUID();
    const quizId = crypto.randomUUID();

    await database.insert(users).values([
      { id: userA, email: "a@example.com", fullName: "A" },
      { id: userB, email: "b@example.com", fullName: "B" },
    ]);
    await database
      .insert(quizzes)
      .values({ id: quizId, code: "VSAT-0001", title: "Đề", durationMinutes: 50 });

    const expiredId = await seedAttempt({
      quizId,
      userId: userA,
      startedAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
    });
    const activeId = await seedAttempt({ quizId, userId: userB, startedAt: new Date() });

    const result = await service.submitExpiredAttempts();

    expect(result).toEqual({ found: 1, submitted: 1, failed: 0 });

    const [expired] = await database
      .select()
      .from(examAttempts)
      .where(eq(examAttempts.id, expiredId));
    const [active] = await database
      .select()
      .from(examAttempts)
      .where(eq(examAttempts.id, activeId));

    expect(expired?.status).toBe("submitted");
    expect(active?.status).toBe("in_progress");
  });

  it("does nothing when no attempt is overdue", async () => {
    expect(await service.submitExpiredAttempts()).toEqual({ found: 0, submitted: 0, failed: 0 });
  });
});
