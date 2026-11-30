import { describe, expect, it } from "bun:test";

import { enterRequestContext, getRequestContext, setRequestUserId } from "../config/logger";
import { db, type Database } from "../db";
import { runWithWorkerContext, type TWorkerContext } from "./worker-context";

class FakeDatabase {
  constructor(private readonly label: string) {}

  whoAmI(): string {
    return this.label;
  }
}

function createContext(label: string): TWorkerContext {
  return { db: new FakeDatabase(label) as unknown as Database, rateLimiters: {} };
}

function useFakeDb(): FakeDatabase {
  return db as unknown as FakeDatabase;
}

describe("db proxy", () => {
  it("resolves to the database of the current worker context", () => {
    const result = runWithWorkerContext(createContext("request-a"), () => useFakeDb().whoAmI());

    expect(result).toBe("request-a");
  });

  it("keeps concurrent requests isolated across awaits", async () => {
    async function run(label: string, delayMs: number): Promise<string> {
      return runWithWorkerContext(createContext(label), async () => {
        await new Promise((resolve) => setTimeout(resolve, delayMs));

        return useFakeDb().whoAmI();
      });
    }

    const results = await Promise.all([run("slow", 20), run("fast", 1)]);

    expect(results).toEqual(["slow", "fast"]);
  });
});

describe("request context on Workers", () => {
  it("stores the request id in the worker context instead of using enterWith", () => {
    const context = createContext("any");

    runWithWorkerContext(context, () => {
      enterRequestContext({ requestId: "req-1" });

      expect(getRequestContext()?.requestId).toBe("req-1");
    });

    expect(context.requestContext?.requestId).toBe("req-1");
  });

  it("attaches the user id to the current request only", () => {
    const first = createContext("first");
    const second = createContext("second");

    runWithWorkerContext(first, () => {
      enterRequestContext({ requestId: "req-first" });
      setRequestUserId("user-1");
    });
    runWithWorkerContext(second, () => {
      enterRequestContext({ requestId: "req-second" });
    });

    expect(first.requestContext?.userId).toBe("user-1");
    expect(second.requestContext?.userId).toBeUndefined();
  });

  it("keeps request ids separate for concurrent requests", async () => {
    async function run(requestId: string, delayMs: number): Promise<string | undefined> {
      return runWithWorkerContext(createContext(requestId), async () => {
        enterRequestContext({ requestId });
        await new Promise((resolve) => setTimeout(resolve, delayMs));

        return getRequestContext()?.requestId;
      });
    }

    const results = await Promise.all([run("a", 15), run("b", 1)]);

    expect(results).toEqual(["a", "b"]);
  });
});
