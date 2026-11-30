import { afterEach, describe, expect, it } from "bun:test";

import { env } from "../../config/env";
import { assertExamImportEnabled, isExamImportEnabled } from "./quizzes-import.guard";

const originalValue = env.EXAM_IMPORT_ENABLED;

afterEach(() => {
  env.EXAM_IMPORT_ENABLED = originalValue;
});

describe("exam import guard", () => {
  it("is enabled by default", () => {
    env.EXAM_IMPORT_ENABLED = undefined;

    expect(isExamImportEnabled()).toBe(true);
    expect(assertExamImportEnabled()).toBeUndefined();
  });

  it("stays enabled for any value other than 'false'", () => {
    env.EXAM_IMPORT_ENABLED = "true";

    expect(assertExamImportEnabled()).toBeUndefined();
  });

  it("returns a 503 Problem Details response when disabled", async () => {
    env.EXAM_IMPORT_ENABLED = "false";

    const response = assertExamImportEnabled();
    const body = (await response?.json()) as { type: string; title: string; status: number };

    expect(response?.status).toBe(503);
    expect(response?.headers.get("content-type")).toBe("application/problem+json");
    expect(body).toMatchObject({ type: "about:blank", title: "Service Unavailable", status: 503 });
  });
});
