import { z } from "zod";

import { HOLIDAY_THEME_IDS } from "../constants/holiday.constants";
import {
  type THolidaySettings,
  type THolidayThemeId,
  type TUpdateHolidaySettingsInput,
} from "../types/holiday.types";

const themeSchema = z
  .object({
    startDate: z.string(),
    endDate: z.string(),
    greeting: z.string().max(80, "Lời chúc tối đa 80 ký tự"),
  })
  .superRefine((value, ctx) => {
    const { startDate, endDate } = value;

    if (!startDate && !endDate) return;

    if (!startDate) {
      ctx.addIssue({ code: "custom", path: ["startDate"], message: "Chọn ngày bắt đầu" });

      return;
    }

    if (!endDate || endDate < startDate) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "Ngày kết thúc phải từ ngày bắt đầu trở đi",
      });
    }
  });

export const holidaySettingsSchema = z.object({
  enabled: z.boolean(),
  themes: z.object({
    tet: themeSchema,
    reunification: themeSchema,
    "national-day": themeSchema,
    "teachers-day": themeSchema,
    "exam-season": themeSchema,
    noel: themeSchema,
  }),
});

export type THolidayFormValues = z.infer<typeof holidaySettingsSchema>;

export function toFormValues(settings: THolidaySettings | undefined): THolidayFormValues {
  const pick = (themeId: THolidayThemeId) => {
    const found = settings?.schedules.find((item) => item.themeId === themeId);

    return {
      startDate: found?.startDate ?? "",
      endDate: found?.endDate ?? "",
      greeting: found?.greeting ?? "",
    };
  };

  const themes = Object.fromEntries(
    HOLIDAY_THEME_IDS.map((themeId) => [themeId, pick(themeId)]),
  ) as THolidayFormValues["themes"];

  return { enabled: settings?.enabled ?? true, themes };
}

/** Chủ đề bỏ trống cả hai ngày thì không có lịch. */
export function toUpdateInput(values: THolidayFormValues): TUpdateHolidaySettingsInput {
  const schedules = HOLIDAY_THEME_IDS.flatMap((themeId) => {
    const theme = values.themes[themeId];

    if (!theme.startDate) return [];

    return [{ themeId, ...theme, greeting: theme.greeting.trim() }];
  });

  return { enabled: values.enabled, schedules };
}
