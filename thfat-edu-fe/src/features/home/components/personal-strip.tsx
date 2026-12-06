"use client";

import { useStudentExams } from "@/features/exams/hooks/use-student-exams";
import { useLeaderboard } from "@/features/leaderboard/hooks/use-leaderboard";
import { useLeaderboardQuizzes } from "@/features/leaderboard/hooks/use-leaderboard-quizzes";
import { useMySchedule } from "@/features/schedule/hooks/use-my-schedule";
import { useState, type ReactNode } from "react";

import { getNextSession } from "../utils/next-session";
import { PersonalStripTile } from "./personal-strip-tile";

const STUDENT_EXAM_FETCH_LIMIT = 50;

function formatDay(dayOfWeek: number): string {
  return dayOfWeek === 7 ? "Chủ nhật" : `Thứ ${dayOfWeek + 1}`;
}

/** Dải cá nhân của Student: mỗi ô chỉ hiện khi có dữ liệu; cả dải trống thì hiện một ô mời chọn đề. */
export function PersonalStrip() {
  const [now] = useState(() => new Date());
  const { data: exams } = useStudentExams({ limit: STUDENT_EXAM_FETCH_LIMIT });
  const { data: schedule } = useMySchedule();
  const { data: quizzes } = useLeaderboardQuizzes({ limit: 1 });
  const latestQuiz = quizzes?.items[0];
  const { data: leaderboard } = useLeaderboard({ quizId: latestQuiz?.id, limit: 1 });

  const examItems = exams?.items ?? [];
  const inProgress = examItems.find((exam) => exam.attemptStatus === "in_progress");
  const newExams = examItems.filter((exam) => exam.attemptStatus === "not_started");
  const nextSession = getNextSession({ items: schedule?.items ?? [], now });
  const myRank = leaderboard?.myRank;

  const tiles: ReactNode[] = [];

  if (inProgress) {
    tiles.push(
      <PersonalStripTile
        key="in-progress"
        label="Đang làm dở"
        title={inProgress.title}
        detail="Tiếp tục bài thi của bạn"
        href={`/exams/${inProgress.id}/room`}
      />,
    );
  }

  if (newExams[0]) {
    tiles.push(
      <PersonalStripTile
        key="new-exam"
        label="Đề chưa làm"
        title={newExams[0].title}
        detail={newExams.length > 1 ? `và ${newExams.length - 1} đề khác` : undefined}
        href="/exams"
      />,
    );
  }

  if (nextSession) {
    tiles.push(
      <PersonalStripTile
        key="next-session"
        label="Buổi học kế tiếp"
        title={`${formatDay(nextSession.dayOfWeek)}, ${nextSession.startTime}`}
        detail={nextSession.className}
        href="/schedule"
      />,
    );
  }

  if (myRank && latestQuiz) {
    tiles.push(
      <PersonalStripTile
        key="rank"
        label="Hạng của bạn"
        title={`Hạng ${myRank.rank}/${leaderboard?.total ?? myRank.rank}`}
        detail={latestQuiz.title}
        href="/leaderboard"
      />,
    );
  }

  // Chưa tải xong thì không hiện gì, tránh nháy ô "Chọn đề thi đầu tiên".
  if (tiles.length === 0 && !exams) return null;

  if (tiles.length === 0) {
    tiles.push(
      <PersonalStripTile
        key="first-exam"
        label="Bắt đầu"
        title="Chọn đề thi đầu tiên"
        href="/exams"
      />,
    );
  }

  return (
    <section
      aria-label="Tổng quan của bạn"
      className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
    >
      {tiles}
    </section>
  );
}
