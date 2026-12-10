"use client";

import { DataTableRowActions } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { type ColumnDef } from "@tanstack/react-table";
import { Lock, Trash2, Users } from "lucide-react";

import { CLASS_STATUS_LABELS, formatAcademicYear } from "../constants";
import { type TClass } from "../types";

type TCreateClassColumnsOptions = {
  onManage: (item: TClass) => void;
  onClose: (item: TClass) => void;
  onDelete: (item: TClass) => void;
};

export function createClassColumns({
  onManage,
  onClose,
  onDelete,
}: TCreateClassColumnsOptions): ColumnDef<TClass>[] {
  return [
    {
      accessorKey: "code",
      header: "Mã lớp",
      meta: { mobile: "secondary" },
      cell: ({ row }) => (
        <span className="text-foreground font-mono text-sm font-semibold tracking-wider">
          {row.original.code}
        </span>
      ),
    },
    {
      accessorKey: "name",
      header: "Tên lớp",
      meta: { mobile: "primary" },
      cell: ({ row }) => (
        <span className="text-foreground line-clamp-1 text-sm">{row.original.name}</span>
      ),
    },
    {
      accessorKey: "academicYear",
      header: "Năm học",
      cell: ({ row }) => (
        <span className="text-muted-foreground text-xs">
          {formatAcademicYear(row.original.academicYear)}
        </span>
      ),
    },
    {
      accessorKey: "studentCount",
      header: "Sĩ số",
      meta: { mobile: "secondary" },
      cell: ({ row }) => <span className="text-xs">{row.original.studentCount} học sinh</span>,
    },
    {
      accessorKey: "status",
      header: "Trạng thái",
      meta: { mobile: "secondary" },
      cell: ({ row }) => (
        <Badge
          variant={row.original.status === "active" ? "secondary" : "outline"}
          className="text-xs font-normal"
        >
          {CLASS_STATUS_LABELS[row.original.status]}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: () => <div className="text-right">Thao tác</div>,
      meta: { mobile: "actions" },
      cell: ({ row }) => {
        const item = row.original;
        const isClosed = item.status === "closed";

        return (
          <DataTableRowActions
            row={item}
            actions={[
              {
                id: "students",
                label: "Quản lý lớp",
                icon: <Users className="size-4" />,
                onClick: () => onManage(item),
              },
              {
                id: "close",
                label: "Đóng lớp",
                icon: <Lock className="size-4" />,
                disabled: isClosed,
                onClick: () => onClose(item),
              },
              {
                id: "delete",
                label: "Xóa lớp",
                icon: <Trash2 className="size-4" />,
                variant: "destructive" as const,
                onClick: () => onDelete(item),
              },
            ]}
          />
        );
      },
    },
  ];
}
