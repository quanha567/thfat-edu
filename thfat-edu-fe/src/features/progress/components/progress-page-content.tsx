"use client";

import { PageHero } from "@/components/layout";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthUser } from "@/features/auth/hooks/use-auth-user";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { PROGRESS_COPY } from "../constants/progress.constants";
import { useMyProgress } from "../hooks/use-my-progress";
import { ProgressActivityCard } from "./progress-activity-card";
import { ProgressEmptyState } from "./progress-empty-state";
import { ProgressPartCard } from "./progress-part-card";
import { ProgressScoreList } from "./progress-score-list";
import { ProgressSummary } from "./progress-summary";

export function ProgressPageContent() {
  const { data: user, isLoading: isUserLoading } = useAuthUser();
  const router = useRouter();
  const isStudent = user?.role === "student";
  const { data, isLoading, isError } = useMyProgress(isStudent);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace("/login");
    }
  }, [user, isUserLoading, router]);

  function renderBody() {
    if (isUserLoading || (isStudent && isLoading)) {
      return <Skeleton className="h-64 rounded-xl" />;
    }

    if (user && !isStudent) {
      return (
        <p className="text-muted-foreground text-sm">Tiến trình luyện đề chỉ dành cho học sinh.</p>
      );
    }

    if (isError) {
      return (
        <p className="text-destructive text-sm">
          Không thể tải tiến trình luyện đề. Vui lòng thử lại.
        </p>
      );
    }

    if (!data) return null;

    return (
      <div className="space-y-6">
        <ProgressSummary {...data.summary} />
        <ProgressActivityCard activity={data.activity} activeDays={data.summary.activeDays} />

        {data.trend.length === 0 ? (
          <ProgressEmptyState />
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            <ProgressScoreList trend={data.trend} />
            <ProgressPartCard trend={data.trend} />
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <PageHero title={PROGRESS_COPY.heroTitle} description={PROGRESS_COPY.heroDescription} />
      <div className="app-container py-8">{renderBody()}</div>
    </>
  );
}
