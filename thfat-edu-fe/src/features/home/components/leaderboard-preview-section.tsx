"use client";

import { FadeInView } from "@/components/motion";
import { Card } from "@/components/ui/card";
import { useLeaderboard } from "@/features/leaderboard/hooks/use-leaderboard";
import { useLeaderboardQuizzes } from "@/features/leaderboard/hooks/use-leaderboard-quizzes";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { StudentRow } from "./student-row";

const PODIUM_SIZE = 3;

/** Top 3 của đề mới nhất có thí sinh nộp bài (cũng là đề mặc định của trang /leaderboard). */
export function LeaderboardPreviewSection() {
  const { data: quizzesData, isLoading: isQuizzesLoading } = useLeaderboardQuizzes({ limit: 1 });
  const latestQuiz = quizzesData?.items[0];

  const { data: leaderboard, isLoading: isLeaderboardLoading } = useLeaderboard({
    quizId: latestQuiz?.id,
    limit: PODIUM_SIZE,
  });

  const students = (leaderboard?.items ?? []).filter((item) => item.rank <= PODIUM_SIZE);
  const isLoading = isQuizzesLoading || isLeaderboardLoading;

  return (
    <FadeInView id="leaderboard" delay={0.15} className="h-full">
      <Card className="border-border bg-card flex h-full flex-col justify-between rounded-3xl border p-7 shadow-xs transition-all hover:shadow-md sm:p-8">
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="relative h-6 w-6 shrink-0">
                <Image
                  src="/images/home/feature-trophy-3d.png"
                  alt="Cúp vinh danh"
                  fill
                  className="object-contain"
                />
              </div>
              <h3 className="text-foreground text-lg font-bold sm:text-xl">Bảng vinh danh</h3>
            </div>

            <Link
              href="/leaderboard"
              className="text-primary-600 hover:text-primary-700 inline-flex items-center gap-1 text-sm font-semibold transition-colors"
            >
              <span>Xem tất cả</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <p className="text-muted-foreground mb-4 line-clamp-1 text-xs sm:text-sm">
            {latestQuiz
              ? `Top 3 đề ${latestQuiz.title}`
              : "Những gương mặt xuất sắc nhất từng đề thi"}
          </p>

          {!isLoading && students.length === 0 ? (
            <p className="text-muted-foreground py-6 text-center text-sm">
              Chưa có thí sinh nào trên bảng vinh danh.
            </p>
          ) : (
            <div className="divide-border/60 divide-y">
              {students.map((student, idx) => (
                <StudentRow
                  key={student.userId}
                  student={student}
                  isLast={idx === students.length - 1}
                />
              ))}
            </div>
          )}
        </div>
      </Card>
    </FadeInView>
  );
}
