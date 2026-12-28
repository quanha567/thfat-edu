import { type TActiveHoliday, type THolidayThemeId } from "../types/holiday.types";

export const HOLIDAY_CACHE_TAG = "holiday-theme";

export const NO_HOLIDAY: TActiveHoliday = { themeId: null, greeting: "" };

export const PREVIEW_THEME_PARAM = "preview-holiday";

export const PREVIEW_GREETING_PARAM = "preview-greeting";

type THolidayTheme = {
  name: string;
  defaultGreeting: string;
  /** Ảnh hero riêng của chủ đề; chưa khai báo thì trang chủ giữ ảnh thường. */
  heroImage?: string;
};

/** Prompt tạo ảnh: docs/design/holiday-image-prompts.md. */
export const HOLIDAY_THEMES: Record<THolidayThemeId, THolidayTheme> = {
  tet: {
    name: "Tết Nguyên đán",
    defaultGreeting: "Chúc mừng năm mới, học tốt thi đỗ!",
  },
  reunification: {
    name: "30/4 và 1/5",
    defaultGreeting: "Mừng ngày 30/4 và Quốc tế Lao động 1/5!",
  },
  "national-day": {
    name: "Quốc khánh 2/9",
    defaultGreeting: "Mừng Quốc khánh 2/9!",
  },
  "teachers-day": {
    name: "Ngày Nhà giáo 20/11",
    defaultGreeting: "Chúc mừng Ngày Nhà giáo Việt Nam 20/11!",
  },
  "exam-season": {
    name: "Mùa thi THPT",
    defaultGreeting: "Mùa thi đến rồi, bình tĩnh và tự tin nhé!",
  },
  noel: {
    name: "Giáng sinh",
    defaultGreeting: "Giáng sinh vui vẻ và an lành!",
  },
};

export const HOLIDAY_THEME_IDS = Object.keys(HOLIDAY_THEMES) as THolidayThemeId[];

export function isHolidayThemeId(value: unknown): value is THolidayThemeId {
  return typeof value === "string" && Object.hasOwn(HOLIDAY_THEMES, value);
}
