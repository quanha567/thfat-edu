import { getApiBaseUrl } from "@/lib/api";
import { extractApiErrorMessage } from "@/lib/api-error";
import { queryKeys } from "@/lib/query-keys";
import { useQuery } from "@tanstack/react-query";

import { type TProgressResponse } from "../types";

function getProgressApiUrl(): string {
  const baseUrl = getApiBaseUrl();
  const cleanBase = baseUrl.endsWith("/api") ? baseUrl : `${baseUrl}/api`;

  return `${cleanBase}/me/progress`;
}

/** `enabled` tắt truy vấn với vai trò không phải học sinh để khỏi gọi API bị từ chối. */
export function useMyProgress(enabled = true) {
  return useQuery<TProgressResponse>({
    queryKey: queryKeys.progress.me(),
    queryFn: async () => {
      const res = await fetch(getProgressApiUrl(), { credentials: "include" });

      if (!res.ok) {
        const errorData = await res.json().catch(() => null);

        throw new Error(extractApiErrorMessage(errorData, "Không thể tải tiến trình luyện đề."));
      }

      return res.json();
    },
    enabled,
    staleTime: 60 * 1000,
  });
}
