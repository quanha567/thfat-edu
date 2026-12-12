import { getApiBaseUrl } from "@/lib/api";
import { extractApiErrorMessage } from "@/lib/api-error";
import { queryKeys } from "@/lib/query-keys";
import { useQuery } from "@tanstack/react-query";

import { type TUser } from "../types";

export function useUser(id: string) {
  return useQuery<TUser>({
    queryKey: queryKeys.users.detail(id),
    queryFn: async () => {
      const baseUrl = getApiBaseUrl();
      const cleanBase = baseUrl.endsWith("/api") ? baseUrl : `${baseUrl}/api`;
      const res = await fetch(`${cleanBase}/users/${id}`, { credentials: "include" });

      if (!res.ok) {
        const errorData = await res.json().catch(() => null);

        throw new Error(extractApiErrorMessage(errorData, "Không thể tải hồ sơ."));
      }

      return res.json();
    },
    staleTime: 30 * 1000,
    retry: false,
  });
}
