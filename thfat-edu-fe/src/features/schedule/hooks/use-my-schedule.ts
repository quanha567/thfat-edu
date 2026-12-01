import { getApiBaseUrl } from "@/lib/api";
import { extractApiErrorMessage } from "@/lib/api-error";
import { queryKeys } from "@/lib/query-keys";
import { useQuery } from "@tanstack/react-query";

import { type TScheduleResponse } from "../types";

function getScheduleApiUrl(path = ""): string {
  const baseUrl = getApiBaseUrl();
  const cleanBase = baseUrl.endsWith("/api") ? baseUrl : `${baseUrl}/api`;

  return `${cleanBase}/schedule${path}`;
}

/** `enabled` tắt truy vấn với vai trò không có lịch học (admin) để khỏi gọi API bị từ chối. */
export function useMySchedule(enabled = true) {
  return useQuery<TScheduleResponse>({
    queryKey: queryKeys.schedule.me(),
    queryFn: async () => {
      const res = await fetch(getScheduleApiUrl("/me"), { credentials: "include" });

      if (!res.ok) {
        const errorData = await res.json().catch(() => null);

        throw new Error(extractApiErrorMessage(errorData, "Không thể tải lịch học."));
      }

      return res.json();
    },
    enabled,
    staleTime: 60 * 1000,
  });
}
