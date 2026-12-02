import { describe, expect, it } from "bun:test";

import { createMemoryDatabase } from "../../db/memory";
import {
  formatStudentCode,
  issueStudentCode,
  resolveRegistrationYear,
  type TStudentCodeExecutor,
} from "./student-code";

describe("formatStudentCode", () => {
  it("pads the sequence to 4 digits", () => {
    expect(formatStudentCode({ year: 2025, sequence: 42 })).toBe("VSAT-2025-0042");
  });

  it("does not truncate sequences beyond 4 digits", () => {
    expect(formatStudentCode({ year: 2026, sequence: 12345 })).toBe("VSAT-2026-12345");
  });
});

describe("resolveRegistrationYear", () => {
  it("uses Vietnam time around New Year", () => {
    // 17:30 UTC ngày 31/12 đã là 00:30 ngày 01/01 giờ Việt Nam.
    expect(resolveRegistrationYear(new Date("2025-12-31T17:30:00Z"))).toBe(2026);
    expect(resolveRegistrationYear(new Date("2025-12-31T16:30:00Z"))).toBe(2025);
  });
});

describe("issueStudentCode", () => {
  it("increments the counter per registration year", async () => {
    const executor = createMemoryDatabase().db as unknown as TStudentCodeExecutor;
    const now = new Date("2025-06-01T00:00:00Z");

    expect(await issueStudentCode(executor, now)).toBe("VSAT-2025-0001");
    expect(await issueStudentCode(executor, now)).toBe("VSAT-2025-0002");
    expect(await issueStudentCode(executor, new Date("2026-06-01T00:00:00Z"))).toBe(
      "VSAT-2026-0001",
    );
  });

  it("throws when the counter returns no row", async () => {
    const executor = {
      insert: () => ({
        values: () => ({
          onConflictDoUpdate: () => ({ returning: async () => [] }),
        }),
      }),
    } as unknown as TStudentCodeExecutor;

    await expect(issueStudentCode(executor)).rejects.toThrow();
  });
});
