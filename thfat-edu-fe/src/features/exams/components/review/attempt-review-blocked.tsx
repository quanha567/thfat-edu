import { Button } from "@/components/ui/button";
import { ArrowLeft, Lock } from "lucide-react";
import Link from "next/link";

import { type AttemptReviewError } from "../../hooks/use-attempt-review";

export type TAttemptReviewBlockedProps = {
  error: AttemptReviewError | null;
};

function getTitle(status: number | undefined): string {
  if (status === 403) return "Chưa thể xem đáp án";
  if (status === 404) return "Chưa có kết quả để xem";

  return "Không thể tải đáp án";
}

export function AttemptReviewBlocked({ error }: TAttemptReviewBlockedProps) {
  return (
    <div className="bg-muted/50 flex min-h-screen flex-col items-center justify-center px-4">
      <div className="max-w-md space-y-3 text-center">
        <Lock className="text-muted-foreground mx-auto h-8 w-8" aria-hidden="true" />
        <h1 className="text-foreground text-lg font-bold">{getTitle(error?.status)}</h1>
        <p className="text-muted-foreground text-sm">
          {error?.message ?? "Đã xảy ra lỗi khi tải đáp án bài thi."}
        </p>
        <Button asChild variant="outline" className="min-h-11 gap-2">
          <Link href="/exams">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Quay lại danh sách đề thi
          </Link>
        </Button>
      </div>
    </div>
  );
}
