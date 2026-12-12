import { describe, expect, it } from "vitest";

import { formatDuration } from "./utils";

describe("formatDuration", () => {
  it("formats minutes and seconds, and shows a dash for unfinished attempts", () => {
    expect(formatDuration(1805)).toBe("30 phút 5 giây");
    expect(formatDuration(42)).toBe("42 giây");
    expect(formatDuration(null)).toBe("—");
  });
});
