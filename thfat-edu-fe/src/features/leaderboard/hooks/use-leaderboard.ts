import { getApiBaseUrl } from "@/lib/api";
import { extractApiErrorMessage } from "@/lib/api-error";
import { queryKeys } from "@/lib/query-keys";
import { useQuery } from "@tanstack/react-query";

import { LEADERBOARD_PAGE_SIZE } from "../constants/leaderboard.constants";
import { type TLeaderboardParams, type TLeaderboardResponse } from "../types/leaderboard.types";

/** Bảng vinh danh của một đề. Chỉ chạy khi đã có `quizId`. */
export function useLeaderboard(params: TLeaderboardParams = {}) {
  const { quizId } = params;
  const page = params.page ?? 1;
  const limit = params.limit ?? LEADERBOARD_PAGE_SIZE;

  return useQuery<TLeaderboardResponse>({
    queryKey: queryKeys.leaderboard.quiz(quizId ?? "", { page, limit }),
    queryFn: async () => {
      const searchParams = new URLSearchParams({ page: String(page), limit: String(limit) });
      const res = await fetch(
        `${getApiBaseUrl()}/leaderboard/quizzes/${quizId}?${searchParams.toString()}`,
        { credentials: "include" },
      );

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(extractApiErrorMessage(err, "Không thể tải bảng vinh danh."));
      }

      return res.json();
    },
    enabled: Boolean(quizId),
    staleTime: 60 * 1000,
  });
}
