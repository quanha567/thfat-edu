import { getApiBaseUrl } from "@/lib/api";
import { extractApiErrorMessage } from "@/lib/api-error";
import { queryKeys } from "@/lib/query-keys";
import { useQuery } from "@tanstack/react-query";

import { type TLeaderboardQuizzesResponse } from "../types/leaderboard.types";

const QUIZZES_LIMIT = 100;

/** Danh sách đề có bảng vinh danh (mới nhất trước), dùng cho ô chọn đề. */
export function useLeaderboardQuizzes(options: { limit?: number } = {}) {
  const limit = options.limit ?? QUIZZES_LIMIT;

  return useQuery<TLeaderboardQuizzesResponse>({
    queryKey: queryKeys.leaderboard.quizzes({ limit }),
    queryFn: async () => {
      const res = await fetch(`${getApiBaseUrl()}/leaderboard/quizzes?limit=${limit}`, {
        credentials: "include",
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(extractApiErrorMessage(err, "Không thể tải danh sách đề."));
      }

      return res.json();
    },
    staleTime: 60 * 1000,
  });
}
