"use client";

import { type ReactNode } from "react";

import { type THolidayThemeId } from "../types/holiday.types";
import { THEME_ART } from "./art/theme-art";
import { HolidayFooterDecor } from "./holiday-footer-decor";
import { useHoliday } from "./holiday-provider";

export type THolidayDecorSlot = "hero" | "page-hero" | "footer" | "navbar" | "auth" | "leaderboard";

/** Lớp trang trí theo vị trí. Phần tử cha phải có `relative`; mọi lớp đều không nhận chuột. */
function buildSlots(themeId: THolidayThemeId) {
  const { Scene, Motif, motifColors } = THEME_ART[themeId];

  return {
    hero: <Scene variant="hero" />,
    "page-hero": <Scene variant="page" />,
    leaderboard: <Scene variant="flat" />,
    footer: <HolidayFooterDecor themeId={themeId} />,
    navbar: (
      <>
        <div className="bg-holiday-surface/95 border-holiday-gold absolute inset-0 rounded-full border-2" />
        <Motif className={`${motifColors[0]} absolute -top-2 left-2 size-7`} />
        <Motif className={`${motifColors[1]} absolute right-3 -bottom-2 size-6`} />
      </>
    ),
    auth: (
      <>
        <Scene variant="page" />
        <div className="absolute inset-0 bg-gradient-to-r from-(--holiday-bg-strong)/90 to-transparent" />
        {/* Logo màu chỉ đặt trên Logo-safe Surface (ADR 0003): giữ nền sậm ở dải trên cùng. */}
        <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-(--holiday-bg-deep) via-(--holiday-bg-deep)/80 via-60% to-transparent" />
      </>
    ),
  } satisfies Record<THolidayDecorSlot, ReactNode>;
}

type THolidayDecorProps = {
  slot: THolidayDecorSlot;
  className?: string;
};

export function HolidayDecor({ slot, className = "" }: THolidayDecorProps) {
  const { themeId } = useHoliday();

  if (!themeId) return null;

  return (
    <div
      aria-hidden="true"
      data-holiday={themeId}
      data-holiday-bg={themeId}
      className={`pointer-events-none absolute inset-0 ${className}`}
    >
      {buildSlots(themeId)[slot]}
    </div>
  );
}
