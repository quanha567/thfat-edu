"use client";

import { HolidayDecor } from "@/features/holiday/components/holiday-decor";
import {
  LeaderboardHero,
  LeaderboardPagination,
  LeaderboardPinnedBar,
  LeaderboardPodium,
  LeaderboardQuizSelect,
  LeaderboardSkeleton,
  LeaderboardTable,
} from "@/features/leaderboard/components";
import { LEADERBOARD_PAGE_SIZE } from "@/features/leaderboard/constants/leaderboard.constants";
import { useLeaderboard } from "@/features/leaderboard/hooks/use-leaderboard";
import { useLeaderboardQuizzes } from "@/features/leaderboard/hooks/use-leaderboard-quizzes";
import { type TLeaderboardQuiz } from "@/features/leaderboard/types/leaderboard.types";
import Image from "next/image";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";

export function LeaderboardClient() {
  const [quizParam, setQuizParam] = useQueryState("quiz", parseAsString);
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));

  const { data: quizzesData, isLoading: isQuizzesLoading } = useLeaderboardQuizzes();
  const quizzes = quizzesData?.items ?? [];

  // Đề trên URL không hợp lệ (hoặc chưa chọn) thì rơi về đề mới nhất.
  const selectedQuiz = quizzes.find((quiz) => quiz.id === quizParam) ?? quizzes[0] ?? null;
  const currentPage = Math.max(1, page);

  const { data, isLoading: isTableLoading } = useLeaderboard({
    quizId: selectedQuiz?.id,
    page: currentPage,
    limit: LEADERBOARD_PAGE_SIZE,
  });

  // Bục vinh danh luôn là top 3 của đề (trang 1, dùng chung cache khi đang ở trang 1).
  const { data: firstPageData, isLoading: isPodiumLoading } = useLeaderboard({
    quizId: selectedQuiz?.id,
    page: 1,
    limit: LEADERBOARD_PAGE_SIZE,
  });

  const handleQuizChange = (quiz: TLeaderboardQuiz) => {
    void setQuizParam(quiz.id);
    void setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    void setPage(newPage);
  };

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const myRank = data?.myRank ?? null;

  const top3 = (firstPageData?.items ?? []).filter((item) => item.rank >= 1 && item.rank <= 3);
  const isMyRankVisible = myRank ? items.some((item) => item.userId === myRank.userId) : true;
  const isLoading = isQuizzesLoading || isTableLoading;
  const isPodiumPending = isQuizzesLoading || isPodiumLoading;

  return (
    <div className="flex flex-1 flex-col justify-between pb-12 sm:pb-16">
      <div>
        {/* Full-width continuous wave hero & podium section */}
        <section className="from-surface-dark via-surface-dark-high to-primary-700 relative w-full overflow-hidden bg-gradient-to-b pt-20 pb-24 text-white sm:pt-24 sm:pb-32">
          {/* Wide Panoramic Chemistry Hero Background */}
          <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            <Image
              src="/images/leaderboard/leaderboard-hero-bg.jpg"
              alt=""
              fill
              priority
              className="object-cover object-center opacity-30 mix-blend-screen"
            />
            {/* Soft gradient masks for seamless top & bottom blending */}
            <div className="from-surface-dark/75 to-primary-700/85 absolute inset-0 bg-gradient-to-b via-transparent" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,var(--surface-dark)_100%)] opacity-50" />
          </div>

          {/* Ambient background glowing orbs */}
          <div className="bg-primary/20 pointer-events-none absolute top-1/4 -left-20 h-72 w-72 rounded-full blur-3xl" />
          <div className="pointer-events-none absolute top-1/3 right-10 h-80 w-80 rounded-full bg-cyan-400/15 blur-3xl" />

          <HolidayDecor slot="leaderboard" />

          {/* Hero & Podium Content */}
          <div className="app-container relative z-10 space-y-8">
            <LeaderboardHero>
              <LeaderboardQuizSelect
                quizzes={quizzes}
                value={selectedQuiz}
                onChange={handleQuizChange}
                disabled={isQuizzesLoading}
              />
            </LeaderboardHero>

            {isPodiumPending ? <LeaderboardSkeleton /> : <LeaderboardPodium topItems={top3} />}
          </div>

          {/* Smooth organic wave swoosh at bottom */}
          <div className="pointer-events-none absolute right-0 bottom-0 left-0 z-10 w-full overflow-hidden leading-none">
            <svg
              viewBox="0 0 1440 120"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-14 w-full text-white sm:h-24"
              preserveAspectRatio="none"
            >
              <path
                d="M0,45 C280,105 520,10 820,55 C1100,95 1300,30 1440,40 L1440,120 L0,120 Z"
                fill="currentColor"
              />
            </svg>
          </div>
        </section>

        {/* Table Section cleanly overlapping wave */}
        {!isLoading && (
          <section className="app-container relative z-20 -mt-12 sm:-mt-18">
            <div className="space-y-4">
              <LeaderboardTable items={items} currentUserId={myRank?.userId} />

              {total > 0 && (
                <LeaderboardPagination
                  page={currentPage}
                  limit={LEADERBOARD_PAGE_SIZE}
                  total={total}
                  onPageChange={handlePageChange}
                />
              )}
            </div>

            {!isMyRankVisible && myRank && <LeaderboardPinnedBar myRank={myRank} />}
          </section>
        )}
      </div>
    </div>
  );
}
