import { queryKeys } from "@/lib/query-keys";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { type TStudentAttemptsParams, type TStudentAttemptsResponse } from "../types";
import { fetchStudents } from "./fetch-json";

export function useStudentAttempts({ studentId, page, limit, search }: TStudentAttemptsParams) {
  return useQuery({
    queryKey: queryKeys.students.attempts(studentId, { page, limit, search }),
    queryFn: () => {
      const searchParams = new URLSearchParams({ page: String(page), limit: String(limit) });

      if (search) searchParams.set("search", search);

      return fetchStudents<TStudentAttemptsResponse>({
        path: `/${studentId}/attempts?${searchParams.toString()}`,
        errorMessage: "Không thể tải lịch sử làm bài.",
      });
    },
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
}
