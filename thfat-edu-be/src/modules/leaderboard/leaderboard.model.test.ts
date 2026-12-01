import { describe, expect, it } from "bun:test";

import { Value } from "@sinclair/typebox/value";

import { leaderboardQuerySchema, leaderboardQuizzesQuerySchema } from "./leaderboard.model";

describe("leaderboard.model", () => {
  it("applies defaults to the quiz leaderboard query", () => {
    expect(Value.Check(leaderboardQuerySchema, {})).toBe(true);

    const parsed = Value.Decode(leaderboardQuerySchema, {});
    expect(parsed.page).toBe(1);
    expect(parsed.limit).toBe(10);
  });

  it("rejects out-of-range pagination", () => {
    expect(Value.Check(leaderboardQuerySchema, { limit: 51 })).toBe(false);
    expect(Value.Check(leaderboardQuerySchema, { page: 0 })).toBe(false);
  });

  it("applies defaults to the quiz list query", () => {
    const parsed = Value.Decode(leaderboardQuizzesQuerySchema, {});

    expect(parsed.page).toBe(1);
    expect(parsed.limit).toBe(100);
  });
});
