import { getApiBaseUrl } from "@/lib/api";
import { extractApiErrorMessage } from "@/lib/api-error";
import { queryKeys } from "@/lib/query-keys";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { type TExamFilterParams, type TQuizListResponse } from "../types";

const MAX_PAGE_SIZE = 100;

type TFetchPageOptions = {
  params: TExamFilterParams;
  page: number;
  limit: number;
};

async function fetchPage({ params, page, limit }: TFetchPageOptions): Promise<TQuizListResponse> {
  const searchParams = new URLSearchParams();
  searchParams.set("page", String(page));
  searchParams.set("limit", String(limit));
  if (params.status) searchParams.set("status", params.status);
  if (params.search) searchParams.set("search", params.search);

  const res = await fetch(`${getApiBaseUrl()}/quizzes?${searchParams.toString()}`, {
    credentials: "include",
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => null);
    throw new Error(extractApiErrorMessage(errorData, "Không thể tải danh sách đề thi."));
  }

  return res.json();
}

export function useExams(params: TExamFilterParams = {}) {
  return useQuery<TQuizListResponse>({
    queryKey: queryKeys.exams.list(params as Record<string, unknown>),
    queryFn: async () => {
      const wanted = params.limit ?? MAX_PAGE_SIZE;
      const pageSize = Math.min(wanted, MAX_PAGE_SIZE);
      const first = await fetchPage({ params, page: params.page ?? 1, limit: pageSize });

      // Backend giới hạn limit ≤ 100: gộp thêm các trang khi cần nhiều hơn.
      const items = [...first.items];
      let page = first.page;

      while (items.length < Math.min(wanted, first.total) && page * pageSize < first.total) {
        page += 1;
        const next = await fetchPage({ params, page, limit: pageSize });
        if (next.items.length === 0) break;
        items.push(...next.items);
      }

      return { ...first, items: items.slice(0, wanted), limit: wanted };
    },
    staleTime: 60 * 1000,
    placeholderData: keepPreviousData,
  });
}
