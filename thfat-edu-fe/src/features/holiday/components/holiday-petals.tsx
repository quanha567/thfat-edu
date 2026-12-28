"use client";

import { PETALS } from "../constants/petals.constants";
import { THEME_ART } from "./art/theme-art";
import { useHoliday } from "./holiday-provider";

/** Cánh hoa rơi một lượt rồi biến mất; ẩn hẳn khi giảm chuyển động (globals.css). */
export function HolidayPetals() {
  const { themeId } = useHoliday();

  if (!themeId) return null;

  const { particle, motifColors } = THEME_ART[themeId];
  // Tuyết Noel rơi màu trắng, các chủ đề khác theo màu hoạ tiết.
  const colors = themeId === "noel" ? ["text-holiday-cream", "text-holiday-cream"] : motifColors;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {PETALS.map((petal) => (
        <span
          key={petal.left}
          className={`animate-petal-fall absolute top-0 bg-current opacity-0 ${particle} ${colors[petal.tone]}`}
          style={{
            left: petal.left,
            animationDelay: `${petal.delay}s`,
            animationDuration: `${petal.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
