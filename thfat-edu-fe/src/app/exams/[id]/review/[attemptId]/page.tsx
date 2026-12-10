import { Spinner } from "@/components/ui/spinner";
import { AttemptReviewContainer } from "@/features/exams/components/attempt-review-container";
import { Suspense } from "react";

export const metadata = {
  title: "Xem đáp án bài thi | ThFat Edu",
  description: "Xem lại đáp án đúng, bài làm và lời giải chi tiết của bài thi",
};

export default function AttemptReviewPage({
  params,
}: {
  params: Promise<{ id: string; attemptId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="bg-muted/50 flex min-h-screen items-center justify-center">
          <Spinner className="text-primary-600 h-8 w-8" />
        </div>
      }
    >
      <AttemptReviewContainer params={params} />
    </Suspense>
  );
}
