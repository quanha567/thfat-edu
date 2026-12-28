import { THEME_ART } from "@/features/holiday/components/art/theme-art";
import { HOLIDAY_THEME_IDS, HOLIDAY_THEMES } from "@/features/holiday/constants/holiday.constants";

import { Section } from "./section-wrapper";

export function HolidaySection() {
  return (
    <Section id="holiday" title="Chủ đề lễ hội">
      <div className="grid gap-4 md:grid-cols-2">
        {HOLIDAY_THEME_IDS.map((themeId) => {
          const { Scene, Motif, motifColors } = THEME_ART[themeId];

          return (
            <div
              key={themeId}
              data-holiday={themeId}
              className="relative flex h-72 items-end overflow-hidden rounded-xl p-4"
            >
              <Scene variant="page" />
              <p className="bg-holiday-surface text-body-sm relative inline-flex items-center gap-2 rounded-full px-4 py-2 font-semibold text-(--holiday-bg-strong)">
                <Motif className={`${motifColors[1]} size-4`} />
                {HOLIDAY_THEMES[themeId].name}
              </p>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
