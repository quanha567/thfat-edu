"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { ProgressActivityCard } from "@/features/progress/components/progress-activity-card";
import { ProgressPartCard } from "@/features/progress/components/progress-part-card";
import { ProgressScoreList } from "@/features/progress/components/progress-score-list";
import { ProgressSummary } from "@/features/progress/components/progress-summary";

import { useStudentProgress } from "../hooks/use-student-progress";

export function StudentProgressTab({ studentId }: { studentId: string }) {
  const { data, isLoading, isError } = useStudentProgress(studentId);

  if (isLoading) return <Skeleton className="h-64 rounded-xl" />;

  if (isError || !data) {
    return (
      <p className="text-destructive text-sm">
        Không thể tải tiến trình luyện đề. Vui lòng thử lại.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <ProgressSummary {...data.summary} />
      <ProgressActivityCard activity={data.activity} activeDays={data.summary.activeDays} />

      {data.trend.length === 0 ? (
        <p className="border-border text-muted-foreground rounded-xl border border-dashed p-6 text-center text-sm">
          Học sinh chưa nộp đề nào.
        </p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <ProgressScoreList trend={data.trend} viewer="staff" />
          <ProgressPartCard trend={data.trend} singleExamHint="Cần thêm đề để thấy xu hướng." />
        </div>
      )}
    </div>
  );
}
