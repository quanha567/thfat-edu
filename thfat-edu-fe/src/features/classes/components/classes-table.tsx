"use client";

import { DataTable } from "@/components/data-table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { type Nullable } from "@thfat-edu/shared";
import { RotateCcw } from "lucide-react";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import { useMemo, useState } from "react";

import { CLASS_STATUS_FILTER_OPTIONS, DEFAULT_CLASS_PAGE_SIZE } from "../constants";
import { useCloseClass, useDeleteClass } from "../hooks/use-class-mutations";
import { useClasses } from "../hooks/use-classes";
import { type TClass, type TClassStatusFilter } from "../types";
import { createClassColumns } from "./classes-columns";

type TConfirmTarget = { type: "close" | "delete"; item: TClass };

export type TClassesTableProps = {
  onManage: (item: TClass) => void;
};

export function ClassesTable({ onManage }: TClassesTableProps) {
  const [status, setStatus] = useQueryState("status", parseAsString.withDefault("all"));
  const [search, setSearch] = useQueryState("q", parseAsString.withDefault(""));
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const [pageSize, setPageSize] = useQueryState(
    "pageSize",
    parseAsInteger.withDefault(DEFAULT_CLASS_PAGE_SIZE),
  );
  const [confirm, setConfirm] = useState<Nullable<TConfirmTarget>>(null);

  const { data, isLoading, isPlaceholderData } = useClasses({
    page,
    limit: pageSize,
    status: status as TClassStatusFilter,
    search,
  });
  const closeMutation = useCloseClass();
  const deleteMutation = useDeleteClass();
  const isPending = closeMutation.isPending || deleteMutation.isPending;

  const columns = useMemo(
    () =>
      createClassColumns({
        onManage,
        onClose: (item) => setConfirm({ type: "close", item }),
        onDelete: (item) => setConfirm({ type: "delete", item }),
      }),
    [onManage],
  );

  function handleResetFilters() {
    setStatus("all");
    setSearch("");
    setPage(1);
  }

  async function handleConfirm() {
    if (!confirm) return;

    const mutation = confirm.type === "close" ? closeMutation : deleteMutation;

    await mutation.mutateAsync({ id: confirm.item.id }).catch(() => undefined);
    setConfirm(null);
  }

  const isClose = confirm?.type === "close";
  const confirmLabel = isClose ? "Đóng lớp" : "Xóa";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <DataTable
        columns={columns}
        data={data?.items ?? []}
        isLoading={isLoading || isPlaceholderData}
        totalCount={data?.total ?? 0}
        pageIndex={page}
        pageSize={pageSize}
        pageSizeOptions={[20, 50, 100]}
        onPageChange={setPage}
        onPageSizeChange={(newSize) => {
          setPageSize(newSize);
          setPage(1);
        }}
        itemName="lớp học"
        searchValue={search}
        searchPlaceholder="Tìm theo mã hoặc tên lớp"
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        filters={
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={status}
              onValueChange={(val) => {
                setStatus(val);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 w-[180px] text-xs">
                <SelectValue placeholder="Chọn trạng thái" />
              </SelectTrigger>
              <SelectContent>
                {CLASS_STATUS_FILTER_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value} className="text-xs">
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {(status !== "all" || search) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleResetFilters}
                className="text-muted-foreground h-9 gap-1.5 px-2.5 text-xs"
              >
                <RotateCcw className="size-3.5" />
                <span>Đặt lại</span>
              </Button>
            )}
          </div>
        }
        emptyTitle="Chưa có lớp học nào"
        emptyDescription="Bấm “Tạo lớp học” để bắt đầu xếp học sinh vào lớp."
        onResetFilters={handleResetFilters}
      />

      <AlertDialog open={Boolean(confirm)} onOpenChange={(open) => !open && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{isClose ? "Đóng lớp?" : "Xóa lớp?"}</AlertDialogTitle>
            <AlertDialogDescription>
              {isClose
                ? `Lớp ${confirm?.item.code} sẽ không nhận thêm học sinh. Lịch sử xếp lớp vẫn được giữ.`
                : `Lớp ${confirm?.item.code} sẽ bị xóa vĩnh viễn. Chỉ xóa được lớp chưa từng có học sinh.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Hủy</AlertDialogCancel>
            <AlertDialogAction
              disabled={isPending}
              onClick={(e) => {
                e.preventDefault();
                handleConfirm();
              }}
            >
              {isPending ? "Đang xử lý..." : confirmLabel}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
