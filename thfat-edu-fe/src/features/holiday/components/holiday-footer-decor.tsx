import { type THolidayThemeId } from "../types/holiday.types";
import { THEME_ART } from "./art/theme-art";

/** Trang trí footer: nền sậm, viền trên và cảnh riêng của từng chủ đề. */
export function HolidayFooterDecor({ themeId }: { themeId: THolidayThemeId }) {
  const { Footer } = THEME_ART[themeId];

  return (
    <>
      <div className="absolute inset-0 bg-(--holiday-bg-strong)" />
      <Footer />
    </>
  );
}
