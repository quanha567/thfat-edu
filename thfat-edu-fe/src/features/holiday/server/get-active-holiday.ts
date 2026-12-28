import { getApiBaseUrl } from "@/lib/api";

import { HOLIDAY_CACHE_TAG, isHolidayThemeId, NO_HOLIDAY } from "../constants/holiday.constants";
import { type TActiveHoliday } from "../types/holiday.types";

const HOLIDAY_REVALIDATE_SECONDS = 300;

export function parseActiveHoliday(data: unknown): TActiveHoliday {
  if (typeof data !== "object" || data === null) {
    return NO_HOLIDAY;
  }

  const { themeId, greeting } = data as Record<string, unknown>;

  if (!isHolidayThemeId(themeId)) {
    return NO_HOLIDAY;
  }

  return { themeId, greeting: typeof greeting === "string" ? greeting : "" };
}

/** Lỗi gì cũng trả về "không có chủ đề": trang trí không được làm hỏng trang. */
export async function getActiveHoliday(): Promise<TActiveHoliday> {
  try {
    const res = await fetch(`${getApiBaseUrl()}/holiday-theme`, {
      next: { revalidate: HOLIDAY_REVALIDATE_SECONDS, tags: [HOLIDAY_CACHE_TAG] },
    });

    if (!res.ok) {
      return NO_HOLIDAY;
    }

    return parseActiveHoliday(await res.json());
  } catch {
    return NO_HOLIDAY;
  }
}
