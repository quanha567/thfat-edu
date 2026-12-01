import { describe, expect, it } from "bun:test";

import { formatTime, isValidTime, rangesOverlap, toMinutes } from "./class-schedule.utils";

describe("class schedule time helpers", () => {
  it("converts HH:MM and HH:MM:SS to minutes", () => {
    expect(toMinutes("08:30")).toBe(510);
    expect(toMinutes("08:30:00")).toBe(510);
  });

  it("drops seconds from Postgres time values", () => {
    expect(formatTime("19:00:00")).toBe("19:00");
  });

  it("validates 24-hour HH:MM", () => {
    expect(isValidTime("07:05")).toBe(true);
    expect(isValidTime("24:00")).toBe(false);
    expect(isValidTime("7:05")).toBe(false);
    expect(isValidTime("07:60")).toBe(false);
  });

  it("detects overlapping ranges but not touching ones", () => {
    const base = { startTime: "18:00", endTime: "19:30" };

    expect(rangesOverlap(base, { startTime: "19:00", endTime: "20:00" })).toBe(true);
    expect(rangesOverlap(base, { startTime: "18:30", endTime: "19:00" })).toBe(true);
    expect(rangesOverlap(base, { startTime: "19:30", endTime: "21:00" })).toBe(false);
    expect(rangesOverlap(base, { startTime: "16:00", endTime: "18:00" })).toBe(false);
  });

  it("treats Postgres time strings the same as HH:MM", () => {
    expect(
      rangesOverlap(
        { startTime: "18:00:00", endTime: "19:30:00" },
        { startTime: "19:00", endTime: "20:00" },
      ),
    ).toBe(true);
  });
});
