"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Clock,
  FileText,
  type LucideIcon,
  ListChecks,
  Play,
  Repeat,
  RotateCcw,
  Timer,
} from "lucide-react";
import Link from "next/link";

import { type TStudentExamListItem } from "../types";
import { ExamStartConfirmDialog } from "./exam-start-confirm-dialog";

export type TStudentExamCardProps = {
  exam: TStudentExamListItem;
};

type TStatusConfig = {
  badgeClass: string;
  dotClass: string;
  text: string;
};

function getStatusConfig(
  isCompleted: boolean,
  isInProgress: boolean,
  canTakeExam: boolean,
): TStatusConfig {
  if (isInProgress) {
    return {
      badgeClass: "bg-warning-50 text-warning-700 ",
      dotClass: "bg-warning-500 animate-pulse",
      text: "Đang làm",
    };
  }

  if (isCompleted && !canTakeExam) {
    return {
      badgeClass: "bg-muted text-muted-foreground ",
      dotClass: "bg-neutral-400",
      text: "Hết lượt",
    };
  }

  if (isCompleted) {
    return {
      badgeClass: "bg-success-50 text-success-700 ",
      dotClass: "bg-success-500",
      text: "Đã nộp",
    };
  }

  return {
    badgeClass: "bg-primary-50 text-primary-700 ",
    dotClass: "bg-primary-500",
    text: "Chưa làm",
  };
}

function getAttemptText(maxAttempts: number | null | undefined, attemptCount: number) {
  if (maxAttempts && maxAttempts > 0) return `${attemptCount}/${maxAttempts} lượt`;

  return `${attemptCount} lượt`;
}

function formatRemaining(seconds: number): string {
  if (seconds <= 0) return "Sắp hết giờ";

  const totalMinutes = Math.ceil(seconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) return `Còn khoảng ${totalMinutes} phút`;
  if (minutes === 0) return `Còn khoảng ${hours} giờ`;

  return `Còn khoảng ${hours} giờ ${minutes} phút`;
}

type TSecondaryActionOptions = {
  canTakeExam: boolean;
  cooldownRemaining: number;
  exam: TStudentExamListItem;
};

function renderSecondaryAction({ canTakeExam, cooldownRemaining, exam }: TSecondaryActionOptions) {
  if (canTakeExam) {
    return (
      <ExamStartConfirmDialog
        examTitle={exam.title}
        durationMinutes={exam.durationMinutes}
        href={`/exams/${exam.id}/room`}
        triggerClassName="bg-primary-600 hover:bg-primary-700 flex-1 rounded-full font-semibold text-white"
      >
        <RotateCcw className="h-4 w-4" />
        Thi lại
      </ExamStartConfirmDialog>
    );
  }

  if (cooldownRemaining > 0) {
    return (
      <Button
        disabled
        variant="outline"
        size="lg"
        className="flex-1 rounded-full text-xs font-medium"
      >
        Chờ {Math.ceil(cooldownRemaining / 60)}p
      </Button>
    );
  }

  return null;
}

type TMetaProps = {
  icon: LucideIcon;
  text: string;
};

function Meta({ icon: Icon, text }: TMetaProps) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon className="text-muted-foreground h-4 w-4" />
      {text}
    </span>
  );
}

export function StudentExamCard({ exam }: TStudentExamCardProps) {
  const isCompleted = exam.attemptStatus === "submitted";
  const isInProgress = exam.attemptStatus === "in_progress";
  const canTakeExam = exam.canTakeExam ?? !isCompleted;
  const cooldownRemaining = exam.cooldownRemainingSeconds ?? 0;
  const attemptCount = exam.attemptCount ?? (isCompleted ? 1 : 0);
  const displayScore = exam.displayScore ?? exam.score;
  const status = getStatusConfig(isCompleted, isInProgress, canTakeExam);

  const scoreNum = displayScore ? parseFloat(displayScore) : 0;
  const totalNum = parseFloat(exam.totalPoints) || 150;
  const scorePercentage = Math.min(100, Math.max(0, Math.round((scoreNum / totalNum) * 100)));

  const secondaryAction = isCompleted
    ? renderSecondaryAction({ canTakeExam, cooldownRemaining, exam })
    : null;
  const reviewButton =
    isCompleted && exam.allowAnswerReview && exam.attemptId ? (
      <Button
        asChild
        variant="outline"
        size="lg"
        className="text-primary-700 w-full flex-1 rounded-full font-semibold"
      >
        <Link href={`/exams/${exam.id}/review/${exam.attemptId}`}>
          <ListChecks className="h-4 w-4" aria-hidden="true" />
          Xem đáp án
        </Link>
      </Button>
    ) : null;

  return (
    <Card className="border-border bg-card group flex h-full flex-col gap-5 rounded-3xl border p-6 shadow-[var(--elevation-1)] transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:shadow-[var(--elevation-3)]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-muted-foreground font-mono text-xs font-medium tracking-wide">
          {exam.code}
        </span>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${status.badgeClass}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} />
          {status.text}
        </span>
      </div>

      <div className="space-y-3">
        <h3 className="text-primary-900 line-clamp-2 text-lg leading-snug font-bold tracking-tight">
          {exam.title}
        </h3>

        <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
          <Meta icon={Clock} text={`${exam.durationMinutes} phút`} />
          <Meta
            icon={FileText}
            text={
              exam.totalQuestions > 0
                ? `${exam.totalQuestions} câu`
                : `${parseFloat(exam.totalPoints)} điểm`
            }
          />
          <Meta icon={Repeat} text={getAttemptText(exam.maxAttempts, attemptCount)} />
        </div>

        {isInProgress && typeof exam.remainingSeconds === "number" && (
          <p className="text-warning-700 inline-flex items-center gap-1.5 text-sm font-semibold">
            <Timer className="h-4 w-4" />
            {formatRemaining(exam.remainingSeconds)}
          </p>
        )}
      </div>

      <div className="mt-auto space-y-4">
        {isCompleted && displayScore !== null && (
          <div className="space-y-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-success-700 text-3xl leading-none font-extrabold">
                {displayScore}
              </span>
              <span className="text-muted-foreground text-sm">/ {totalNum} điểm</span>
            </div>
            <div className="bg-success-100 h-1.5 w-full overflow-hidden rounded-full">
              <div
                className="bg-success-600 h-full rounded-full"
                style={{ width: `${scorePercentage}%` }}
              />
            </div>
          </div>
        )}

        {isInProgress && (
          <Button
            asChild
            size="lg"
            className="bg-warning-500 hover:bg-warning-600 w-full rounded-full font-semibold text-white"
          >
            <Link href={`/exams/${exam.id}/room`}>
              <Play className="h-4 w-4 fill-current" />
              Tiếp tục làm bài
            </Link>
          </Button>
        )}

        {!isInProgress && isCompleted && (
          <div className="space-y-2">
            <div className="flex w-full items-center gap-2">
              <Button
                asChild
                variant="outline"
                size="lg"
                className="flex-1 rounded-full font-semibold"
              >
                <Link href={`/exams/${exam.id}/result`}>Xem kết quả</Link>
              </Button>
              {secondaryAction ?? reviewButton}
            </div>
            {secondaryAction && reviewButton}
          </div>
        )}

        {!isInProgress && !isCompleted && (
          <ExamStartConfirmDialog
            examTitle={exam.title}
            durationMinutes={exam.durationMinutes}
            href={`/exams/${exam.id}/room`}
            triggerClassName="bg-primary-600 hover:bg-primary-700 w-full rounded-full font-semibold text-white"
          >
            <Play className="h-4 w-4 fill-current" />
            Bắt đầu làm bài
          </ExamStartConfirmDialog>
        )}
      </div>
    </Card>
  );
}

export function ExamCardSkeleton() {
  return (
    <div className="border-border bg-card flex flex-col gap-5 rounded-3xl border p-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-20 rounded-md" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <Skeleton className="h-12 w-full rounded-md" />
      <Skeleton className="h-11 w-full rounded-full" />
    </div>
  );
}
