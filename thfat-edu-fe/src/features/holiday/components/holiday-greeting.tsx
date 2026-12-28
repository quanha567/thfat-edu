"use client";

import { HOLIDAY_THEMES } from "../constants/holiday.constants";
import { THEME_ART } from "./art/theme-art";
import { useHoliday } from "./holiday-provider";

export function HolidayGreeting({ className = "" }: { className?: string }) {
  const { themeId, greeting } = useHoliday();

  if (!themeId) return null;

  const { Motif, motifColors } = THEME_ART[themeId];

  return (
    <p
      data-holiday={themeId}
      className={`bg-holiday-surface text-body-sm inline-flex items-center gap-2 rounded-full border border-(--holiday-bg-strong)/30 px-4 py-2 font-semibold text-(--holiday-bg-strong) ${className}`}
    >
      <Motif className={`${motifColors[1]} size-4 shrink-0`} />
      {greeting.trim() || HOLIDAY_THEMES[themeId].defaultGreeting}
    </p>
  );
}
