import { Spinner } from "@/components/ui/spinner";
import { ExamResultContainer } from "@/features/exams/components/exam-result-container";
import { Suspense } from "react";

export const metadata = {
  title: "Kết quả bài thi | ThFat Edu",
  description: "Bảng điểm chi tiết và đánh giá năng lực bài thi Hóa học",
};

export default function ExamResultPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="bg-muted/50 flex min-h-screen items-center justify-center">
          <Spinner className="text-primary-600 h-8 w-8" />
        </div>
      }
    >
      <ExamResultContainer params={params} />
    </Suspense>
  );
}
