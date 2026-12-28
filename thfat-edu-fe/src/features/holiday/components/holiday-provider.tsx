"use client";

import { useAuthUser } from "@/features/auth/hooks/use-auth-user";
import { type WithChildren } from "@thfat-edu/shared";
import { createContext, useContext, useMemo, useSyncExternalStore } from "react";

import {
  isHolidayThemeId,
  NO_HOLIDAY,
  PREVIEW_GREETING_PARAM,
  PREVIEW_THEME_PARAM,
} from "../constants/holiday.constants";
import { type TActiveHoliday } from "../types/holiday.types";

const HolidayContext = createContext<TActiveHoliday>(NO_HOLIDAY);

export function useHoliday(): TActiveHoliday {
  return useContext(HolidayContext);
}

function subscribe(): () => void {
  return () => {};
}

function readSearch(): string {
  return window.location.search;
}

function readServerSearch(): string {
  return "";
}

type THolidayProviderProps = WithChildren<{ holiday: TActiveHoliday }>;

/** Chủ đề đang bật, lấy từ server. Riêng admin có thể xem trước bằng tham số trên URL. */
export function HolidayProvider({ holiday, children }: THolidayProviderProps) {
  const { data: user } = useAuthUser();
  const search = useSyncExternalStore(subscribe, readSearch, readServerSearch);
  const isAdmin = user?.role === "admin";

  const value = useMemo<TActiveHoliday>(() => {
    const params = new URLSearchParams(search);
    const previewId = params.get(PREVIEW_THEME_PARAM);

    if (!isAdmin || !isHolidayThemeId(previewId)) return holiday;

    return { themeId: previewId, greeting: params.get(PREVIEW_GREETING_PARAM) ?? "" };
  }, [holiday, isAdmin, search]);

  return <HolidayContext.Provider value={value}>{children}</HolidayContext.Provider>;
}
