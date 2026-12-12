"use client";

import { DataTable } from "@/components/data-table";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";

import { useStudentAttempts } from "../hooks/use-student-attempts";
import { STUDENT_ATTEMPT_COLUMNS } from "./student-attempts-columns";

const PAGE_SIZE = 10;

export function StudentAttemptsTab({ studentId }: { studentId: string }) {
  const [search, setSearch] = useQueryState("q", parseAsString.withDefault(""));
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const [pageSize, setPageSize] = useQueryState("pageSize", parseAsInteger.withDefault(PAGE_SIZE));
  const { data, isLoading, isPlaceholderData, isError } = useStudentAttempts({
    studentId,
    page,
    limit: pageSize,
    search: search.trim(),
  });

  if (isError) {
    return (
      <p className="text-destructive text-sm">Không thể tải lịch sử làm bài. Vui lòng thử lại.</p>
    );
  }

  function handleSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  return (
    <DataTable
      columns={STUDENT_ATTEMPT_COLUMNS}
      data={data?.items ?? []}
      isLoading={isLoading || isPlaceholderData}
      totalCount={data?.total ?? 0}
      pageIndex={page}
      pageSize={pageSize}
      pageSizeOptions={[10, 20, 50]}
      onPageChange={setPage}
      onPageSizeChange={(size) => {
        setPageSize(size);
        setPage(1);
      }}
      itemName="lượt làm"
      searchValue={search}
      searchPlaceholder="Tìm theo tên hoặc mã đề"
      onSearchChange={handleSearch}
      emptyTitle="Chưa có lượt làm nào"
      emptyDescription="Lượt làm bài của học sinh sẽ hiện ở đây."
      onResetFilters={() => handleSearch("")}
    />
  );
}
