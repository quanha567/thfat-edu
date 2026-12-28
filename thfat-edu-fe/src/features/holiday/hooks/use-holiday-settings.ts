import { getApiBaseUrl } from "@/lib/api";
import { extractApiErrorMessage } from "@/lib/api-error";
import { queryKeys } from "@/lib/query-keys";
import { useQuery } from "@tanstack/react-query";

import { type THolidaySettings } from "../types/holiday.types";

export function useHolidaySettings() {
  return useQuery<THolidaySettings>({
    queryKey: queryKeys.settings.holiday(),
    queryFn: async () => {
      const res = await fetch(`${getApiBaseUrl()}/admin/settings/holiday`, {
        credentials: "include",
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(extractApiErrorMessage(errorData, "Không thể tải lịch chủ đề."));
      }

      return res.json();
    },
    staleTime: 60 * 1000,
  });
}
