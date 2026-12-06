import { type TScheduleItem } from "@/features/schedule/types";
import { describe, expect, it } from "vitest";

import { getNextSession } from "./next-session";

function session(options: { id: string; dayOfWeek: number; startTime: string }): TScheduleItem {
  return {
    sessionId: options.id,
    classId: "class-1",
    classCode: "12A",
    className: "Lớp 12A",
    dayOfWeek: options.dayOfWeek,
    startTime: options.startTime,
    endTime: "21:00",
    location: null,
    teachers: [],
  };
}

// 2026-12-02 is a Wednesday (dayOfWeek 3).
const WEDNESDAY_10_00 = new Date(2026, 11, 2, 10, 0);

describe("getNextSession", () => {
  it("returns null when there are no sessions", () => {
    expect(getNextSession({ items: [], now: WEDNESDAY_10_00 })).toBeNull();
  });

  it("picks a later session on the same day", () => {
    const items = [
      session({ id: "mon", dayOfWeek: 1, startTime: "19:00" }),
      session({ id: "wed-evening", dayOfWeek: 3, startTime: "19:00" }),
    ];

    expect(getNextSession({ items, now: WEDNESDAY_10_00 })?.sessionId).toBe("wed-evening");
  });

  it("skips a session that already started today and wraps to next week", () => {
    const items = [
      session({ id: "wed-morning", dayOfWeek: 3, startTime: "08:00" }),
      session({ id: "fri", dayOfWeek: 5, startTime: "19:00" }),
    ];

    expect(getNextSession({ items, now: WEDNESDAY_10_00 })?.sessionId).toBe("fri");
  });

  it("wraps around the week when only earlier days remain", () => {
    const items = [session({ id: "mon", dayOfWeek: 1, startTime: "19:00" })];

    expect(getNextSession({ items, now: WEDNESDAY_10_00 })?.sessionId).toBe("mon");
  });

  it("treats Sunday as day 7", () => {
    const sunday = new Date(2026, 11, 6, 10, 0);
    const items = [
      session({ id: "sun", dayOfWeek: 7, startTime: "19:00" }),
      session({ id: "mon", dayOfWeek: 1, startTime: "19:00" }),
    ];

    expect(getNextSession({ items, now: sunday })?.sessionId).toBe("sun");
  });
});
