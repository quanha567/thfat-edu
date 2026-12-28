import { describe, expect, it } from "vitest";

import { holidaySettingsSchema, toFormValues, toUpdateInput } from "./holiday-settings.schema";

const empty = toFormValues(undefined);

function withTet(tet: Partial<(typeof empty)["themes"]["tet"]>) {
  return { ...empty, themes: { ...empty.themes, tet: { ...empty.themes.tet, ...tet } } };
}

describe("holidaySettingsSchema", () => {
  it("cho phép để trống cả hai ngày và không tạo lịch", () => {
    expect(holidaySettingsSchema.safeParse(empty).success).toBe(true);
    expect(toUpdateInput(empty)).toEqual({ enabled: true, schedules: [] });
  });

  it("từ chối khi chỉ có một ngày hoặc ngày kết thúc đứng trước", () => {
    const onlyStart = withTet({ startDate: "2027-01-28" });
    const onlyEnd = withTet({ endDate: "2027-02-12" });
    const reversed = withTet({ startDate: "2027-02-12", endDate: "2027-01-28" });

    for (const values of [onlyStart, onlyEnd, reversed]) {
      expect(holidaySettingsSchema.safeParse(values).success).toBe(false);
    }
  });

  it("tạo lịch và cắt khoảng trắng lời chúc", () => {
    const values = withTet({
      startDate: "2027-01-28",
      endDate: "2027-02-12",
      greeting: "  Chúc mừng năm mới  ",
    });

    expect(toUpdateInput(values).schedules).toEqual([
      {
        themeId: "tet",
        startDate: "2027-01-28",
        endDate: "2027-02-12",
        greeting: "Chúc mừng năm mới",
      },
    ]);
  });
});
