import { describe, expect, it } from "bun:test";

import { BadRequestError, ConflictError } from "../../middlewares/error-handler";
import { DEFAULT_HOLIDAY_SETTINGS, type THolidaySchedule } from "./settings.model";
import { assertValidSchedules, resolveActiveHoliday } from "./settings.service";

const tet: THolidaySchedule = {
  themeId: "tet",
  startDate: "2027-01-28",
  endDate: "2027-02-12",
  greeting: "Chúc mừng năm mới Đinh Mùi",
};

const settings = { enabled: true, schedules: [tet] };

describe("resolveActiveHoliday", () => {
  it("trả chủ đề trong ngày bắt đầu theo giờ Việt Nam", () => {
    // 17:00 UTC ngày 27 là 00:00 ngày 28 tại Việt Nam.
    const active = resolveActiveHoliday(settings, new Date("2027-01-27T17:00:00Z"));

    expect(active).toEqual({ themeId: "tet", greeting: tet.greeting });
  });

  it("tính trọn ngày kết thúc", () => {
    const active = resolveActiveHoliday(settings, new Date("2027-02-12T16:59:59Z"));

    expect(active.themeId).toBe("tet");
  });

  it("không có chủ đề ngoài khoảng ngày", () => {
    const before = resolveActiveHoliday(settings, new Date("2027-01-27T16:59:59Z"));
    const after = resolveActiveHoliday(settings, new Date("2027-02-12T17:00:00Z"));

    expect(before).toEqual({ themeId: null, greeting: "" });
    expect(after).toEqual({ themeId: null, greeting: "" });
  });

  it("công tắc tắt khẩn thắng lịch", () => {
    const active = resolveActiveHoliday(
      { ...settings, enabled: false },
      new Date("2027-02-01T00:00:00Z"),
    );

    expect(active.themeId).toBeNull();
  });

  it("mặc định không có chủ đề", () => {
    expect(resolveActiveHoliday(DEFAULT_HOLIDAY_SETTINGS, new Date()).themeId).toBeNull();
  });
});

describe("assertValidSchedules", () => {
  it("chấp nhận lịch hợp lệ", () => {
    expect(() => assertValidSchedules([tet])).not.toThrow();
  });

  it("từ chối ngày không tồn tại", () => {
    expect(() => assertValidSchedules([{ ...tet, endDate: "2027-02-30" }])).toThrow(
      BadRequestError,
    );
  });

  it("từ chối ngày kết thúc trước ngày bắt đầu", () => {
    expect(() => assertValidSchedules([{ ...tet, endDate: "2027-01-01" }])).toThrow(
      BadRequestError,
    );
  });

  it("từ chối hai lịch của cùng một chủ đề", () => {
    const next = { ...tet, startDate: "2028-01-20", endDate: "2028-02-01" };

    expect(() => assertValidSchedules([tet, next])).toThrow(ConflictError);
  });

  it("từ chối lịch trùng ngày và nêu chủ đề đang trùng", () => {
    const other = {
      ...tet,
      themeId: "noel" as const,
      startDate: "2027-02-12",
      endDate: "2027-02-20",
    };

    expect(() => assertValidSchedules([tet, other])).toThrow(/Tết Nguyên đán/);
  });
});
