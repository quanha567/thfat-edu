import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { type ColumnDef } from "@tanstack/react-table";
import Link from "next/link";

import { type TStudentAttempt, type TStudentAttemptStatus } from "../types";
import { formatAttemptDate, formatAttemptScore, formatDuration } from "../utils";

const STATUS_BADGES: Record<TStudentAttemptStatus, { label: string; className: string }> = {
  submitted: { label: "Đã nộp", className: "border-success-500/40 bg-success-50 text-success-700" },
  in_progress: {
    label: "Đang làm",
    className: "border-warning-500/40 bg-warning-50 text-warning-700",
  },
  abandoned: { label: "Bỏ dở", className: "border-error-500/40 bg-error-50 text-error-700" },
};

export const STUDENT_ATTEMPT_COLUMNS: ColumnDef<TStudentAttempt>[] = [
  {
    id: "quiz",
    meta: { mobile: "primary" },
    header: "Đề thi",
    cell: ({ row }) => (
      <div className="flex flex-col">
        <span className="text-foreground line-clamp-2 text-sm font-medium">
          {row.original.title}
        </span>
        <span className="text-muted-foreground text-xs">{row.original.code}</span>
      </div>
    ),
  },
  {
    id: "date",
    meta: { mobile: "secondary" },
    header: "Ngày giờ nộp",
    cell: ({ row }) => (
      <span className="text-muted-foreground text-xs whitespace-nowrap">
        {row.original.submittedAt ? formatAttemptDate(row.original.submittedAt) : "—"}
      </span>
    ),
  },
  {
    id: "duration",
    header: "Thời gian làm",
    cell: ({ row }) => (
      <span className="text-xs whitespace-nowrap">
        {formatDuration(row.original.durationSeconds)}
      </span>
    ),
  },
  {
    id: "answered",
    header: "Số câu đã trả lời",
    cell: ({ row }) => (
      <span className="text-xs tabular-nums">
        {row.original.status === "submitted" ? row.original.totalAnswered : "—"}
      </span>
    ),
  },
  {
    id: "score",
    meta: { mobile: "secondary" },
    header: "Điểm",
    cell: ({ row }) => (
      <span className="text-sm font-bold tabular-nums">{formatAttemptScore(row.original)}</span>
    ),
  },
  {
    id: "status",
    meta: { mobile: "secondary" },
    header: "Trạng thái",
    cell: ({ row }) => {
      const badge = STATUS_BADGES[row.original.status];

      return (
        <Badge variant="outline" className={badge.className}>
          {badge.label}
        </Badge>
      );
    },
  },
  {
    id: "actions",
    meta: { mobile: "actions" },
    header: () => <div className="text-right">Thao tác</div>,
    cell: ({ row }) => {
      const { status, quizId, attemptId } = row.original;

      if (status !== "submitted") return null;

      return (
        <div className="text-right">
          <Button asChild variant="ghost" size="sm" className="min-h-11 text-xs">
            <Link href={`/exams/${quizId}/review/${attemptId}`}>Xem đáp án</Link>
          </Button>
        </div>
      );
    },
  },
];
