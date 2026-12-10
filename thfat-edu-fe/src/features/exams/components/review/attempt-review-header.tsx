"use client";

import { Button } from "@/components/ui/button";
import { ArrowLeft, CalendarClock, Eye } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode } from "react";

import { type TAttemptReview } from "../../types";
import { type TReviewStats } from "../../utils/attempt-review.utils";
import { ReviewStatTiles } from "./review-stat-tiles";

export type TAttemptReviewHeaderProps = {
  review: TAttemptReview;
  stats: TReviewStats;
  /** Công cụ lọc, đặt cùng hàng với thống kê. */
  children?: ReactNode;
};

function formatSubmittedAt(iso: string): string {
  return new Date(iso).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" });
}

export function AttemptReviewHeader({ review, stats, children }: TAttemptReviewHeaderProps) {
  const router = useRouter();
  const isStaff = review.viewer === "staff";

  return (
    <header className="border-primary-100 from-primary-50 to-card space-y-4 rounded-2xl border bg-gradient-to-br p-4 shadow-xs md:p-6">
      <div className="flex flex-wrap items-center gap-3">
        {isStaff ? (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-2 min-h-11 gap-1.5"
            onClick={() => router.back()}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Quay lại
          </Button>
        ) : (
          <Button asChild variant="ghost" size="sm" className="-ml-2 min-h-11 gap-1.5">
            <Link href={`/exams/${review.quizId}/result`}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Về bảng điểm
            </Link>
          </Button>
        )}

        {isStaff && (
          <output className="bg-warning-50 text-warning-700 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
            <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Đang xem bài của {review.student.fullName}
            {review.student.studentCode ? ` (${review.student.studentCode})` : ""}
          </output>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 flex-1 basis-72 space-y-1.5">
          <p className="text-primary-700 text-xs font-semibold tracking-wide uppercase">
            Xem lại đáp án
          </p>
          <h1 className="text-h2 text-primary-900 font-extrabold text-balance">
            {review.quizTitle}
          </h1>
          <p className="text-muted-foreground inline-flex items-center gap-1.5 text-sm">
            <CalendarClock className="h-4 w-4" aria-hidden="true" />
            Nộp lúc {formatSubmittedAt(review.submittedAt)}
          </p>
        </div>

        <div className="bg-card border-border rounded-xl border px-5 py-3 text-center shadow-xs">
          <p className="text-muted-foreground text-xs font-medium">Điểm</p>
          <p className="text-primary-700 text-3xl leading-tight font-extrabold tabular-nums">
            {review.score ?? "---"}
          </p>
          <p className="text-muted-foreground text-xs tabular-nums">
            / {parseFloat(review.totalPoints)} điểm
          </p>
        </div>
      </div>

      <div className="border-primary-100 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <ReviewStatTiles stats={stats} />
        {children}
      </div>
    </header>
  );
}
