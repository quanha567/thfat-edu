import { describe, expect, it } from "bun:test";

import { AttemptsService } from "./attempts.service";

function createService(expiredRows: Array<{ id: string; userId: string }>) {
  const chain = {
    from: () => chain,
    innerJoin: () => chain,
    where: () => chain,
    orderBy: () => chain,
    limit: async () => expiredRows,
  };
  const database = { select: () => chain };
  const service = new AttemptsService(database as never, {} as never);

  return service;
}

describe("AttemptsService.submitExpiredAttempts", () => {
  it("submits every expired attempt sequentially with its own owner", async () => {
    const service = createService([
      { id: "a1", userId: "u1" },
      { id: "a2", userId: "u2" },
    ]);
    const calls: string[] = [];
    let running = 0;
    let maxRunning = 0;

    (service as unknown as { submitAndGradeAttempt: unknown }).submitAndGradeAttempt = async (
      attemptId: string,
      userId: string,
    ) => {
      running += 1;
      maxRunning = Math.max(maxRunning, running);
      calls.push(`${attemptId}:${userId}`);
      await Promise.resolve();
      running -= 1;
    };

    const result = await service.submitExpiredAttempts();

    expect(calls).toEqual(["a1:u1", "a2:u2"]);
    expect(maxRunning).toBe(1);
    expect(result).toEqual({ found: 2, submitted: 2, failed: 0 });
  });

  it("keeps going when one attempt fails", async () => {
    const service = createService([
      { id: "a1", userId: "u1" },
      { id: "a2", userId: "u2" },
    ]);

    (service as unknown as { submitAndGradeAttempt: unknown }).submitAndGradeAttempt = async (
      attemptId: string,
    ) => {
      if (attemptId === "a1") throw new Error("boom");
    };

    const result = await service.submitExpiredAttempts({ batchSize: 10, graceSeconds: 0 });

    expect(result).toEqual({ found: 2, submitted: 1, failed: 1 });
  });

  it("returns zeros when nothing is expired", async () => {
    const service = createService([]);

    expect(await service.submitExpiredAttempts()).toEqual({ found: 0, submitted: 0, failed: 0 });
  });
});
