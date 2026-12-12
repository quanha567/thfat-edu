import { and, eq, gt, inArray, isNotNull, isNull } from "drizzle-orm";

import { type Database, db as defaultDb } from "../../db";
import {
  examAnswers,
  examAttempts,
  quizQuestions,
  quizSections,
  quizSubItems,
  quizzes,
  type TSectionType,
} from "../../db/schema";
import { type SettingsService, settingsService as defaultSettingsService } from "../settings";
import {
  PROGRESS_SECTION_TYPES,
  type TProgressActivity,
  type TProgressPart,
  type TProgressResponse,
  type TProgressTrendItem,
} from "./progress.model";

export const ACTIVITY_WEEKS = 26;
const TREND_LIMIT = 10;
const ELIGIBLE_QUIZ_STATUSES = ["published", "archived"] as const;
const MATCHING_MAX_POINTS_PER_ITEM = 1.5;

const DAY_MS = 24 * 60 * 60 * 1000;
// Giờ Việt Nam (Asia/Ho_Chi_Minh) là UTC+7 quanh năm, không có giờ mùa hè.
const VIETNAM_OFFSET_MS = 7 * 60 * 60 * 1000;

type TScorePolicy = "highest" | "latest";

/** Số ngày kể từ 1970-01-01, tính theo giờ Việt Nam. */
export function toVietnamDayNumber(date: Date): number {
  return Math.floor((date.getTime() + VIETNAM_OFFSET_MS) / DAY_MS);
}

function dayNumberToDateKey(dayNumber: number): string {
  return new Date(dayNumber * DAY_MS).toISOString().slice(0, 10);
}

/** Thứ trong tuần với thứ 2 = 0 (1970-01-01 là thứ 5). */
function weekdayIndex(dayNumber: number): number {
  return (dayNumber + 3) % 7;
}

function getActivityStartDayNumber(now: Date): number {
  const today = toVietnamDayNumber(now);

  return today - weekdayIndex(today) - (ACTIVITY_WEEKS - 1) * 7;
}

export type TBuildActivityOptions = {
  submittedAts: Date[];
  now: Date;
};

/** Lịch luyện đề: 26 tuần gần nhất (thứ 2 → chủ nhật), mỗi ô là số lượt nộp trong ngày giờ VN. */
export function buildActivity({ submittedAts, now }: TBuildActivityOptions): TProgressActivity {
  const startDayNumber = getActivityStartDayNumber(now);
  const weeks = Array.from({ length: ACTIVITY_WEEKS }, () => Array.from({ length: 7 }, () => 0));

  for (const submittedAt of submittedAts) {
    const offset = toVietnamDayNumber(submittedAt) - startDayNumber;

    if (offset < 0 || offset >= ACTIVITY_WEEKS * 7) continue;

    const week = weeks[Math.floor(offset / 7)];

    if (week) week[offset % 7] = (week[offset % 7] ?? 0) + 1;
  }

  return { startDate: dayNumberToDateKey(startDayNumber), weeks };
}

export type TPickRepresentativeAttemptOptions<TAttempt> = {
  attempts: TAttempt[];
  policy: TScorePolicy;
};

/**
 * Lượt đại diện của một đề theo Exam Policy: `highest` lấy điểm cao nhất (bằng điểm thì lượt sớm
 * hơn), `latest` lấy lượt nộp gần nhất.
 */
export function pickRepresentativeAttempt<TAttempt extends { score: number; submittedAt: Date }>({
  attempts,
  policy,
}: TPickRepresentativeAttemptOptions<TAttempt>): TAttempt | null {
  let best: TAttempt | null = null;

  for (const attempt of attempts) {
    if (!best) {
      best = attempt;
      continue;
    }

    const isBetter =
      policy === "latest"
        ? attempt.submittedAt.getTime() > best.submittedAt.getTime()
        : attempt.score > best.score ||
          (attempt.score === best.score &&
            attempt.submittedAt.getTime() < best.submittedAt.getTime());

    if (isBetter) best = attempt;
  }

  return best;
}

function resolveScorePolicy({
  quizPolicy,
  globalPolicy,
}: {
  quizPolicy: string | null;
  globalPolicy: TScorePolicy;
}): TScorePolicy {
  if (quizPolicy === "highest" || quizPolicy === "latest") return quizPolicy;

  return globalPolicy;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

type TAttemptRow = {
  id: string;
  quizId: string;
  score: number;
  submittedAt: Date;
};

export type TGetProgressOptions = {
  userId: string;
  now?: Date;
  /** Cho người xem là nhân viên: hiện cả điểm Exam Policy chưa công bố cho học sinh. */
  revealHiddenScores?: boolean;
};

export class ProgressService {
  constructor(
    private readonly database: Database = defaultDb,
    private readonly settingsService: SettingsService = defaultSettingsService,
  ) {}

  /**
   * Tiến trình luyện đề của một học sinh: lịch nộp bài, điểm 10 đề gần nhất (mỗi đề một điểm theo
   * Exam Policy) và số liệu tóm tắt. Chỉ tính lượt đã nộp có trả lời ít nhất một câu, trên đề đã
   * published/archived chưa xóa mềm (cùng quy tắc Bảng vinh danh).
   */
  public async getProgress({
    userId,
    now = new Date(),
    revealHiddenScores = false,
  }: TGetProgressOptions): Promise<TProgressResponse> {
    const rows = await this.database
      .select({
        id: examAttempts.id,
        quizId: examAttempts.quizId,
        score: examAttempts.score,
        submittedAt: examAttempts.submittedAt,
        code: quizzes.code,
        title: quizzes.title,
        totalPoints: quizzes.totalPoints,
        quizScorePolicy: quizzes.scorePolicy,
        quizShowScore: quizzes.showScoreImmediately,
        quizAllowReview: quizzes.allowAnswerReview,
      })
      .from(examAttempts)
      .innerJoin(quizzes, eq(quizzes.id, examAttempts.quizId))
      .where(
        and(
          eq(examAttempts.userId, userId),
          eq(examAttempts.status, "submitted"),
          gt(examAttempts.totalAnswered, 0),
          isNotNull(examAttempts.submittedAt),
          isNull(quizzes.deletedAt),
          inArray(quizzes.status, [...ELIGIBLE_QUIZ_STATUSES]),
        ),
      );

    const settings = await this.settingsService.getExamSettings();
    const activity = buildActivity({
      submittedAts: rows.flatMap((row) => (row.submittedAt ? [row.submittedAt] : [])),
      now,
    });
    const activeDays = activity.weeks.flat().filter((count) => count > 0).length;

    const byQuiz = new Map<string, typeof rows>();

    for (const row of rows) {
      const bucket = byQuiz.get(row.quizId);

      if (bucket) bucket.push(row);
      else byQuiz.set(row.quizId, [row]);
    }

    const representatives = [...byQuiz.values()]
      .flatMap((quizRows) => {
        const first = quizRows[0];

        if (!first) return [];

        const attempts: TAttemptRow[] = quizRows.flatMap((row) =>
          row.submittedAt
            ? [
                {
                  id: row.id,
                  quizId: row.quizId,
                  score: Number(row.score ?? 0),
                  submittedAt: row.submittedAt,
                },
              ]
            : [],
        );
        const chosen = pickRepresentativeAttempt({
          attempts,
          policy: resolveScorePolicy({
            quizPolicy: first.quizScorePolicy,
            globalPolicy: settings.scorePolicy,
          }),
        });

        if (!chosen) return [];

        return [
          {
            chosen,
            code: first.code,
            title: first.title,
            totalPoints: Number(first.totalPoints),
            scoreVisible:
              revealHiddenScores || (first.quizShowScore ?? settings.showScoreImmediately),
            allowAnswerReview: first.quizAllowReview,
          },
        ];
      })
      .sort((a, b) => a.chosen.submittedAt.getTime() - b.chosen.submittedAt.getTime());

    const recent = representatives.slice(-TREND_LIMIT);
    const visibleAttemptIds = recent
      .filter((item) => item.scoreVisible)
      .map((item) => item.chosen.id);
    const partsByAttempt = await this.loadPartsByAttempt(visibleAttemptIds);

    const trend: TProgressTrendItem[] = recent.map((item) => ({
      quizId: item.chosen.quizId,
      code: item.code,
      title: item.title,
      attemptId: item.chosen.id,
      submittedAt: item.chosen.submittedAt.toISOString(),
      scoreVisible: item.scoreVisible,
      allowAnswerReview: item.allowAnswerReview,
      score: item.scoreVisible ? item.chosen.score : null,
      totalPoints: item.totalPoints,
      parts: item.scoreVisible ? (partsByAttempt.get(item.chosen.id) ?? []) : [],
    }));

    return {
      activity,
      trend,
      summary: { examCount: byQuiz.size, activeDays },
    };
  }

  /**
   * Điểm đạt được và điểm tối đa theo loại phần cho các lượt đã chọn. Điểm tối đa là tổng điểm các
   * câu con (câu ghép nối bị chặn 1.5 điểm/câu như khi chấm).
   */
  private async loadPartsByAttempt(attemptIds: string[]): Promise<Map<string, TProgressPart[]>> {
    const result = new Map<string, TProgressPart[]>();

    if (attemptIds.length === 0) return result;

    const rows = await this.database
      .select({
        attemptId: examAttempts.id,
        sectionType: quizSections.sectionType,
        points: quizSubItems.points,
        pointsEarned: examAnswers.pointsEarned,
      })
      .from(examAttempts)
      .innerJoin(quizSections, eq(quizSections.quizId, examAttempts.quizId))
      .innerJoin(quizQuestions, eq(quizQuestions.sectionId, quizSections.id))
      .innerJoin(quizSubItems, eq(quizSubItems.questionId, quizQuestions.id))
      .leftJoin(
        examAnswers,
        and(eq(examAnswers.subItemId, quizSubItems.id), eq(examAnswers.attemptId, examAttempts.id)),
      )
      .where(inArray(examAttempts.id, attemptIds));

    const totals = new Map<string, Map<TSectionType, { earned: number; max: number }>>();

    for (const row of rows) {
      const byType = totals.get(row.attemptId) ?? new Map();
      const current = byType.get(row.sectionType) ?? { earned: 0, max: 0 };
      const rawMax = Number(row.points);
      const max =
        row.sectionType === "matching" ? Math.min(rawMax, MATCHING_MAX_POINTS_PER_ITEM) : rawMax;

      byType.set(row.sectionType, {
        earned: current.earned + Number(row.pointsEarned ?? 0),
        max: current.max + max,
      });
      totals.set(row.attemptId, byType);
    }

    for (const [attemptId, byType] of totals) {
      result.set(
        attemptId,
        PROGRESS_SECTION_TYPES.flatMap((sectionType) => {
          const total = byType.get(sectionType);

          return total
            ? [{ sectionType, earned: round2(total.earned), max: round2(total.max) }]
            : [];
        }),
      );
    }

    return result;
  }
}

export const progressService = new ProgressService();
