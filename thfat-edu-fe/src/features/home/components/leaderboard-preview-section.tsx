"use client";

import { FadeInView } from "@/components/motion";
import { Skeleton } from "@/components/ui/skeleton";
import { LeaderboardPodium, LeaderboardTable } from "@/features/leaderboard/components";
import { useLeaderboard } from "@/features/leaderboard/hooks/use-leaderboard";
import { useLeaderboardQuizzes } from "@/features/leaderboard/hooks/use-leaderboard-quizzes";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { AnalyticsPreview } from "./analytics-preview";

const PODIUM_SIZE = 3;
const PREVIEW_SIZE = 8;

/**
 * Hàng hai khối: minh họa theo dõi luyện đề và bục vinh danh top 3 của đề mới nhất. Bục dùng lại
 * đúng `LeaderboardPodium` của trang /leaderboard (cùng dữ liệu, cùng quy tắc ẩn danh cho khách)
 * trên cùng nền xanh đậm của trang đó.
 */
export function LeaderboardPreviewSection() {
  const { data: quizzesData, isLoading: isQuizzesLoading } = useLeaderboardQuizzes({ limit: 1 });
  const latestQuiz = quizzesData?.items[0];

  const { data: leaderboard, isLoading: isLeaderboardLoading } = useLeaderboard({
    quizId: latestQuiz?.id,
    limit: PREVIEW_SIZE,
  });

  const allItems = leaderboard?.items ?? [];
  const topItems = allItems.filter((item) => item.rank <= PODIUM_SIZE);
  const runnerUps = allItems.filter((item) => item.rank > PODIUM_SIZE);
  const isLoading = isQuizzesLoading || isLeaderboardLoading;
  const hasBoard = isLoading || topItems.length > 0;

  return (
    <section id="leaderboard" className="scroll-mt-20 py-8 md:py-12">
      <div className="app-container grid grid-cols-1 gap-6 xl:grid-cols-12">
        <AnalyticsPreview className={hasBoard ? "xl:col-span-6" : "xl:col-span-12"} />

        {hasBoard && (
          <FadeInView
            delay={0.08}
            className="from-surface-dark via-surface-dark-high to-primary-700 relative flex flex-col overflow-hidden rounded-3xl bg-gradient-to-b p-6 text-white shadow-[var(--elevation-2)] sm:p-8 xl:col-span-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
              <div>
                <h2 className="text-h3 font-bold">Bảng vinh danh</h2>
                {latestQuiz && (
                  <p className="text-primary-100 mt-1 line-clamp-1 text-sm">
                    Top 3 đề {latestQuiz.title}
                  </p>
                )}
              </div>

              <Link
                href="/leaderboard"
                className="focus-visible:ring-ring inline-flex min-h-11 items-center gap-1 rounded-md text-sm font-semibold text-white hover:underline focus-visible:ring-2 focus-visible:outline-none"
              >
                Xem bảng xếp hạng
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-4 flex flex-1 flex-col justify-center">
              {isLoading ? (
                <Skeleton className="h-64 w-full rounded-2xl bg-white/10" />
              ) : (
                <>
                  <LeaderboardPodium topItems={topItems} />
                  {runnerUps.length > 0 && (
                    <div className="mt-6">
                      <LeaderboardTable items={runnerUps} isCompact />
                    </div>
                  )}
                </>
              )}
            </div>
          </FadeInView>
        )}
      </div>
    </section>
  );
}
