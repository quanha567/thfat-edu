"use client";

import { Spinner } from "@/components/ui/spinner";
import { use } from "react";

import { useAttemptReview } from "../hooks/use-attempt-review";
import { AttemptReviewBlocked } from "./review/attempt-review-blocked";
import { AttemptReviewContent } from "./review/attempt-review-content";

export type TAttemptReviewContainerProps = {
  params: Promise<{ id: string; attemptId: string }>;
};

export function AttemptReviewContainer({ params }: TAttemptReviewContainerProps) {
  const { attemptId } = use(params);
  const { data, isLoading, error } = useAttemptReview(attemptId);

  if (isLoading) {
    return (
      <div className="bg-muted/50 flex min-h-screen items-center justify-center">
        <Spinner className="text-primary-600 h-8 w-8" />
      </div>
    );
  }

  if (error || !data) return <AttemptReviewBlocked error={error} />;

  return (
    <div className="bg-muted/50 min-h-screen">
      <AttemptReviewContent review={data} />
    </div>
  );
}
