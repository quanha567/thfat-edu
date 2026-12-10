import { getApiBaseUrl } from "@/lib/api";
import { extractApiErrorMessage } from "@/lib/api-error";
import { queryKeys } from "@/lib/query-keys";
import { useQuery } from "@tanstack/react-query";

import { type TAttemptReview } from "../types";

export class AttemptReviewError extends Error {
  public readonly status: number;

  constructor({ message, status }: { message: string; status: number }) {
    super(message);
    this.name = "AttemptReviewError";
    this.status = status;
  }
}

export function useAttemptReview(attemptId: string) {
  return useQuery<TAttemptReview, AttemptReviewError>({
    queryKey: queryKeys.studentExams.review(attemptId),
    queryFn: async () => {
      const res = await fetch(`${getApiBaseUrl()}/attempts/${attemptId}/review`, {
        credentials: "include",
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => null);

        throw new AttemptReviewError({
          message: extractApiErrorMessage(errorData, "Không thể tải đáp án bài thi."),
          status: res.status,
        });
      }

      return res.json();
    },
    enabled: Boolean(attemptId),
    staleTime: 60 * 1000,
    // Lỗi quyền (403/404) là kết quả cuối cùng, thử lại chỉ làm chậm trang chặn.
    retry: (failureCount, error) =>
      error.status !== 403 && error.status !== 404 && failureCount < 1,
  });
}
