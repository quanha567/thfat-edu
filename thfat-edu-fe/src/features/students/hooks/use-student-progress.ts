import { type TProgressResponse } from "@/features/progress/types";
import { queryKeys } from "@/lib/query-keys";
import { useQuery } from "@tanstack/react-query";

import { fetchStudents } from "./fetch-json";

export function useStudentProgress(studentId: string) {
  return useQuery({
    queryKey: queryKeys.students.progress(studentId),
    queryFn: () =>
      fetchStudents<TProgressResponse>({
        path: `/${studentId}/progress`,
        errorMessage: "Không thể tải tiến trình luyện đề.",
      }),
    staleTime: 60 * 1000,
  });
}
