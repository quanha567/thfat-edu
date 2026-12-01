import { queryKeys } from "@/lib/query-keys";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { requestClasses } from "../classes-api";
import { type TClassDetail, type TClassesListParams, type TClassesListResponse } from "../types";

export function useClasses(params: TClassesListParams = {}) {
  return useQuery<TClassesListResponse>({
    queryKey: queryKeys.classes.list(params as Record<string, unknown>),
    queryFn: () => {
      const searchParams = new URLSearchParams();

      if (params.page) searchParams.set("page", String(params.page));
      if (params.limit) searchParams.set("limit", String(params.limit));
      if (params.search?.trim()) searchParams.set("search", params.search.trim());
      if (params.academicYear) searchParams.set("academicYear", String(params.academicYear));
      if (params.status && params.status !== "all") searchParams.set("status", params.status);

      return requestClasses<TClassesListResponse>({
        path: `?${searchParams.toString()}`,
        fallbackMessage: "Không thể tải danh sách lớp học.",
      });
    },
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
}

export function useClassDetail(id: string | null) {
  return useQuery<TClassDetail>({
    queryKey: queryKeys.classes.detail(id ?? ""),
    queryFn: () =>
      requestClasses<TClassDetail>({
        path: `/${id}`,
        fallbackMessage: "Không thể tải thông tin lớp học.",
      }),
    enabled: Boolean(id),
  });
}
