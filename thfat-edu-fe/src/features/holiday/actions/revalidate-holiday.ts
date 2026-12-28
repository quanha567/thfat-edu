"use server";

import { updateTag } from "next/cache";

import { HOLIDAY_CACHE_TAG } from "../constants/holiday.constants";

export async function revalidateHoliday(): Promise<void> {
  updateTag(HOLIDAY_CACHE_TAG);
}
