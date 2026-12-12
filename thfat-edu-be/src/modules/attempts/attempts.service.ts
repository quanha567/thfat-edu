import { and, desc, eq, inArray, isNull, sql } from "drizzle-orm";

import { type Database, db } from "../../db";
import { chunkForD1, queryInChunks } from "../../db/batch";
import { containsAny } from "../../db/like";
import {
  classEnrollments,
  classTeachers,
  examAnswers,
  examAttempts,
  quizQuestions,
  quizSections,
  quizSubItems,
  quizzes,
  studentProfiles,
  type TAttemptStatus,
  type TExamAttempt,
  users,
} from "../../db/schema";
import { BadRequestError, ForbiddenError, NotFoundError } from "../../middlewares/error-handler";
import { abbreviateFullName } from "../leaderboard/leaderboard.service";
import { loadQuizCounts, loadQuizStructure } from "../quizzes/quiz-structure";
import { type SettingsService, settingsService as defaultSettingsService } from "../settings";
import {
  type TAttemptResult,
  type TCertificate,
  type TAttemptReview,
  type TAttemptReviewViewer,
  type TStudentExamListItem,
  type TStudentExamListResponse,
  type TSubmitAttemptResponse,
  type TSyncAnswerItem,
} from "./attempts.model";
import { scoreQuestion } from "./attempts.scoring";

// ── Grading Helpers ────────────────────────────────────────────────────

export function normalizeBooleanAnswer(value: unknown): "true" | "false" | null {
  if (typeof value !== "string" && typeof value !== "boolean" && typeof value !== "number") {
    return null;
  }

  const raw = String(value).trim().toLowerCase();

  if (["true", "t", "đ", "d", "1", "đúng", "dung"].includes(raw)) {
    return "true";
  }

  if (["false", "f", "s", "0", "sai"].includes(raw)) {
    return "false";
  }

  return null;
}

export function removeVietnameseTones(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}

export function normalizeShortAnswer(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, "").replace(",", ".");
}

export function isShortAnswerCorrect(
  userAnswer: string | null | undefined,
  correctAnswer: string | null | undefined,
  acceptableAnswers?: unknown,
): boolean {
  if (!userAnswer) {
    return false;
  }

  const normalizedUser = normalizeShortAnswer(userAnswer);
  const userNoTone = removeVietnameseTones(normalizedUser);

  const checkMatch = (target: string): boolean => {
    const normalizedTarget = normalizeShortAnswer(target);

    return (
      normalizedTarget === normalizedUser || removeVietnameseTones(normalizedTarget) === userNoTone
    );
  };

  if (correctAnswer && checkMatch(correctAnswer)) {
    return true;
  }

  if (Array.isArray(acceptableAnswers)) {
    return acceptableAnswers.some((ans) => {
      if (typeof ans === "string") {
        return checkMatch(ans);
      }

      return false;
    });
  }

  return false;
}

type TGradedAnswerRow = {
  attemptId: string;
  subItemId: string;
  selectedAnswer: string | null;
  isCorrect: boolean;
  pointsEarned: string;
};

// ── Service Options Types ──────────────────────────────────────────────

export type TListStudentExamsOptions = {
  page?: number;
  limit?: number;
  search?: string;
};

export type TExamRoomSubItem = {
  id: string;
  orderIndex: number;
  label: string;
  content: string;
  options: string[] | null;
  points: string;
};

export type TExamRoomQuestion = {
  id: string;
  orderIndex: number;
  contextContent: string;
  imageUrl: string | null;
  subItems: TExamRoomSubItem[];
};

export type TExamRoomSection = {
  id: string;
  sectionType: string;
  title: string;
  orderIndex: number;
  questions: TExamRoomQuestion[];
};

export type TExamRoomData = {
  attempt: {
    id: string;
    quizId: string;
    startedAt: string;
    durationMinutes: number;
    remainingSeconds: number;
    status: TAttemptStatus;
  };
  quiz: {
    id: string;
    title: string;
    description: string | null;
    durationMinutes: number;
    totalPoints: string;
    sections: TExamRoomSection[];
  };
  savedAnswers: Array<{
    subItemId: string;
    selectedAnswer: string | null;
    isFlagged: boolean;
  }>;
};

// ── Attempts Service ───────────────────────────────────────────────────

/** Chờ thêm để frontend (đồng hồ đếm ngược) tự nộp trước khi cron thu bài. */
const EXPIRED_ATTEMPT_GRACE_SECONDS = 120;
const EXPIRED_ATTEMPT_BATCH_SIZE = 50;

/**
 * Số tham số mỗi dòng `exam_answers` khi INSERT (drizzle bind cả cột có giá trị mặc định: id,
 * attempt_id, sub_item_id, selected_answer, is_correct, points_earned, is_flagged, updated_at). Câu
 * `ON CONFLICT DO UPDATE` còn thêm 1 tham số cho `updated_at`; 8 x 12 + 1 = 97 ≤ 100.
 */
const EXAM_ANSWER_PARAMETERS = 8;

export type TSubmitExpiredAttemptsOptions = {
  graceSeconds?: number;
  batchSize?: number;
};

export type TSubmitExpiredAttemptsResult = {
  found: number;
  submitted: number;
  failed: number;
};

export class AttemptsService {
  constructor(
    private readonly database: Database = db,
    private readonly settingsService: SettingsService = defaultSettingsService,
  ) {}

  public async listStudentExams(
    userId: string | null = null,
    options: TListStudentExamsOptions = {},
  ): Promise<TStudentExamListResponse> {
    const page = Math.max(1, options.page || 1);
    const limit = Math.max(1, Math.min(100, options.limit || 10));
    const offset = (page - 1) * limit;

    const baseConditions = [eq(quizzes.status, "published"), sql`${quizzes.deletedAt} IS NULL`];

    if (options.search) {
      baseConditions.push(
        containsAny({
          columns: [quizzes.title, quizzes.code],
          term: options.search,
        }),
      );
    }

    const whereClause = and(...baseConditions);

    const [{ count }] = await this.database
      .select({ count: sql<number>`cast(count(${quizzes.id}) as integer)` })
      .from(quizzes)
      .where(whereClause);

    const globalSettings = await this.settingsService.getExamSettings();

    const quizRows = await this.database
      .select({
        id: quizzes.id,
        code: quizzes.code,
        title: quizzes.title,
        description: quizzes.description,
        durationMinutes: quizzes.durationMinutes,
        totalPoints: quizzes.totalPoints,
        maxAttempts: quizzes.maxAttempts,
        scorePolicy: quizzes.scorePolicy,
        cooldownMinutes: quizzes.cooldownMinutes,
        showScoreImmediately: quizzes.showScoreImmediately,
        allowAnswerReview: quizzes.allowAnswerReview,
      })
      .from(quizzes)
      .where(whereClause)
      .orderBy(desc(quizzes.createdAt))
      .limit(limit)
      .offset(offset);

    const items: TStudentExamListItem[] = [];
    const quizIds = quizRows.map((quiz) => quiz.id);
    const countsByQuiz = await loadQuizCounts(this.database, quizIds);
    const attemptsByQuiz = await this.loadUserAttemptsByQuiz(userId, quizIds);

    for (const quiz of quizRows) {
      const userAttempts = attemptsByQuiz.get(quiz.id) ?? [];

      const effectiveMaxAttempts = quiz.maxAttempts ?? globalSettings.maxAttempts;
      const effectiveScorePolicy = quiz.scorePolicy ?? globalSettings.scorePolicy;
      const effectiveCooldownMinutes = quiz.cooldownMinutes ?? globalSettings.cooldownMinutes;
      const effectiveShowScoreImmediately =
        quiz.showScoreImmediately ?? globalSettings.showScoreImmediately;

      const inProgressAttempt = userAttempts.find((a) => a.status === "in_progress") ?? null;
      const submittedAttempts = userAttempts.filter((a) => a.status === "submitted");
      const attemptCount = submittedAttempts.length;

      const cooldownRemainingSeconds = this.calculateCooldownRemainingSeconds(
        submittedAttempts,
        effectiveCooldownMinutes,
      );

      let canTakeExam = true;
      if (inProgressAttempt) {
        canTakeExam = true;
      } else if (effectiveMaxAttempts > 0 && attemptCount >= effectiveMaxAttempts) {
        canTakeExam = false;
      } else if (cooldownRemainingSeconds > 0) {
        canTakeExam = false;
      }

      let displayScore: string | null = null;
      if (submittedAttempts.length > 0 && effectiveShowScoreImmediately) {
        if (effectiveScorePolicy === "highest") {
          const validScores = submittedAttempts
            .map((a) => (a.score ? parseFloat(a.score) : 0))
            .filter((s) => !isNaN(s));
          displayScore = validScores.length > 0 ? Math.max(...validScores).toFixed(2) : null;
        } else {
          const sortedSubmitted = [...submittedAttempts].sort(
            (a, b) => (b.submittedAt?.getTime() ?? 0) - (a.submittedAt?.getTime() ?? 0),
          );
          displayScore = sortedSubmitted[0]?.score ?? null;
        }
      }

      const latestAttempt = userAttempts[0] ?? null;
      const { attemptStatus, attemptId, score, submittedAt, remainingSeconds } =
        await this.resolveAttemptStatus(latestAttempt, quiz.durationMinutes);

      const totalQuestions = countsByQuiz.get(quiz.id)?.totalQuestions ?? 0;
      const totalSubItems = countsByQuiz.get(quiz.id)?.totalSubItems ?? 0;

      items.push({
        id: quiz.id,
        code: quiz.code,
        title: quiz.title,
        description: quiz.description,
        durationMinutes: quiz.durationMinutes,
        totalPoints: quiz.totalPoints,
        totalQuestions,
        totalSubItems,
        attemptStatus,
        attemptId,
        score: effectiveShowScoreImmediately ? score : null,
        submittedAt,
        maxAttempts: effectiveMaxAttempts > 0 ? effectiveMaxAttempts : null,
        attemptCount,
        canTakeExam,
        cooldownRemainingSeconds,
        remainingSeconds,
        displayScore,
        allowAnswerReview: quiz.allowAnswerReview,
      });
    }

    return {
      items,
      total: count,
      page,
      limit,
    };
  }

  public async startOrResumeAttempt(quizId: string, userId: string): Promise<TExamRoomData> {
    const [quiz] = await this.database
      .select()
      .from(quizzes)
      .where(and(eq(quizzes.id, quizId), eq(quizzes.status, "published"), sql`deleted_at IS NULL`))
      .limit(1);

    if (!quiz) {
      throw new NotFoundError("Đề thi không tồn tại hoặc chưa được phát hành.");
    }

    const globalSettings = await this.settingsService.getExamSettings();
    const effectiveMaxAttempts = quiz.maxAttempts ?? globalSettings.maxAttempts;
    const effectiveCooldownMinutes = quiz.cooldownMinutes ?? globalSettings.cooldownMinutes;

    const userAttempts = await this.database
      .select()
      .from(examAttempts)
      .where(and(eq(examAttempts.quizId, quizId), eq(examAttempts.userId, userId)))
      .orderBy(desc(examAttempts.createdAt));

    let inProgressAttempt = userAttempts.find((a) => a.status === "in_progress") ?? null;

    if (inProgressAttempt) {
      const endTime = inProgressAttempt.startedAt.getTime() + quiz.durationMinutes * 60 * 1000;
      if (Date.now() > endTime) {
        await this.submitAndGradeAttempt(inProgressAttempt.id, userId);
        inProgressAttempt = null;
      }
    }

    let attempt: TExamAttempt;

    if (inProgressAttempt) {
      attempt = inProgressAttempt;
    } else {
      const submittedAttempts = userAttempts.filter((a) => a.status === "submitted");

      if (effectiveMaxAttempts > 0 && submittedAttempts.length >= effectiveMaxAttempts) {
        throw new BadRequestError(
          `Bạn đã sử dụng hết số lần làm bài cho phép (tối đa ${effectiveMaxAttempts} lần).`,
        );
      }

      const cooldownRemainingSeconds = this.calculateCooldownRemainingSeconds(
        submittedAttempts,
        effectiveCooldownMinutes,
      );
      if (cooldownRemainingSeconds > 0) {
        const waitMinutes = Math.ceil(cooldownRemainingSeconds / 60);
        throw new BadRequestError(
          `Vui lòng đợi thêm ${waitMinutes} phút trước khi bắt đầu lượt thi tiếp theo.`,
        );
      }

      // Unique index một lượt `in_progress` cho mỗi (quiz, user): bấm đúp/2 tab cùng lúc sẽ không
      // tạo lượt thứ hai mà dùng lại lượt vừa được tạo.
      const [newAttempt] = await this.database
        .insert(examAttempts)
        .values({
          quizId,
          userId,
          status: "in_progress",
          startedAt: new Date(),
        })
        .onConflictDoNothing()
        .returning();

      if (newAttempt) {
        attempt = newAttempt;
      } else {
        const [existing] = await this.database
          .select()
          .from(examAttempts)
          .where(
            and(
              eq(examAttempts.quizId, quizId),
              eq(examAttempts.userId, userId),
              eq(examAttempts.status, "in_progress"),
            ),
          )
          .limit(1);

        if (!existing) {
          throw new BadRequestError("Không thể bắt đầu bài thi. Vui lòng thử lại.");
        }

        attempt = existing;
      }
    }

    const remainingSeconds = Math.max(
      0,
      Math.floor(
        (attempt.startedAt.getTime() + quiz.durationMinutes * 60 * 1000 - Date.now()) / 1000,
      ),
    );

    const savedAnswersRows = await this.database
      .select({
        subItemId: examAnswers.subItemId,
        selectedAnswer: examAnswers.selectedAnswer,
        isFlagged: examAnswers.isFlagged,
      })
      .from(examAnswers)
      .where(eq(examAnswers.attemptId, attempt.id));

    const sections = await this.loadExamRoomSections(quizId);

    return {
      attempt: {
        id: attempt.id,
        quizId: quiz.id,
        startedAt: attempt.startedAt.toISOString(),
        durationMinutes: quiz.durationMinutes,
        remainingSeconds,
        status: attempt.status,
      },
      quiz: {
        id: quiz.id,
        title: quiz.title,
        description: quiz.description,
        durationMinutes: quiz.durationMinutes,
        totalPoints: quiz.totalPoints,
        sections,
      },
      savedAnswers: savedAnswersRows,
    };
  }

  public async syncAnswers(
    attemptId: string,
    userId: string,
    answers: TSyncAnswerItem[],
  ): Promise<{ syncedCount: number }> {
    const attempt = await this.getAttemptById(attemptId);

    if (!attempt || attempt.userId !== userId) {
      throw new NotFoundError("Không tìm thấy phiên làm bài.");
    }

    if (attempt.status !== "in_progress") {
      throw new BadRequestError("Phiên làm bài đã kết thúc.");
    }

    const [quiz] = await this.database
      .select()
      .from(quizzes)
      .where(eq(quizzes.id, attempt.quizId))
      .limit(1);

    if (quiz) {
      const endTime = attempt.startedAt.getTime() + quiz.durationMinutes * 60 * 1000;
      if (Date.now() > endTime) {
        await this.submitAndGradeAttempt(attempt.id, userId);
        throw new BadRequestError("Thời gian làm bài đã hết. Bài thi đã được tự động thu.");
      }
    }

    // Với cùng một subItemId, bản ghi sau cùng thắng.
    const latestById = new Map<string, TSyncAnswerItem>();
    for (const item of answers) {
      latestById.set(item.subItemId, item);
    }

    const uniqueItems = [...latestById.values()];

    if (uniqueItems.length > 0) {
      await this.assertSubItemsBelongToQuiz(
        attempt.quizId,
        uniqueItems.map((item) => item.subItemId),
      );

      const withFlag = uniqueItems.filter((item) => item.isFlagged !== undefined);
      const withoutFlag = uniqueItems.filter((item) => item.isFlagged === undefined);

      for (const chunk of chunkForD1(withFlag, EXAM_ANSWER_PARAMETERS)) {
        // oxlint-disable-next-line no-await-in-loop -- tuần tự, mỗi lô một câu lệnh
        await this.database
          .insert(examAnswers)
          .values(
            chunk.map((item) => ({
              attemptId,
              subItemId: item.subItemId,
              selectedAnswer: item.selectedAnswer,
              isFlagged: item.isFlagged ?? false,
            })),
          )
          .onConflictDoUpdate({
            target: [examAnswers.attemptId, examAnswers.subItemId],
            set: {
              selectedAnswer: sql`excluded.selected_answer`,
              isFlagged: sql`excluded.is_flagged`,
              updatedAt: new Date(),
            },
          });
      }

      for (const chunk of chunkForD1(withoutFlag, EXAM_ANSWER_PARAMETERS)) {
        // oxlint-disable-next-line no-await-in-loop -- tuần tự, mỗi lô một câu lệnh
        await this.database
          .insert(examAnswers)
          .values(
            chunk.map((item) => ({
              attemptId,
              subItemId: item.subItemId,
              selectedAnswer: item.selectedAnswer,
            })),
          )
          .onConflictDoUpdate({
            target: [examAnswers.attemptId, examAnswers.subItemId],
            set: {
              selectedAnswer: sql`excluded.selected_answer`,
              updatedAt: new Date(),
            },
          });
      }
    }

    const [{ answeredCount }] = await this.database
      .select({
        answeredCount: sql<number>`cast(count(${examAnswers.id}) as integer)`,
      })
      .from(examAnswers)
      .where(
        and(
          eq(examAnswers.attemptId, attemptId),
          sql`${examAnswers.selectedAnswer} IS NOT NULL AND ${examAnswers.selectedAnswer} != ''`,
        ),
      );

    await this.database
      .update(examAttempts)
      .set({
        totalAnswered: answeredCount,
        updatedAt: new Date(),
      })
      .where(eq(examAttempts.id, attemptId));

    return { syncedCount: answers.length };
  }

  public async submitAndGradeAttempt(
    attemptId: string,
    userId: string,
  ): Promise<TSubmitAttemptResponse> {
    const attempt = await this.getAttemptById(attemptId);

    if (!attempt || attempt.userId !== userId) {
      throw new NotFoundError("Không tìm thấy phiên làm bài.");
    }

    if (attempt.status === "submitted") {
      return {
        attemptId: attempt.id,
        score: attempt.score ?? "0.00",
        totalQuestionsAnswered: attempt.totalAnswered,
        submittedAt: attempt.submittedAt?.toISOString() ?? new Date().toISOString(),
        status: "submitted",
        message: "Bài thi đã được nộp trước đó.",
      };
    }

    const quizWithStructure = await this.loadFullQuizForGrading(attempt.quizId);
    const userAnswers = await this.database
      .select()
      .from(examAnswers)
      .where(eq(examAnswers.attemptId, attemptId));

    const answerMap = new Map<string, string | null>();
    for (const ans of userAnswers) {
      answerMap.set(ans.subItemId, ans.selectedAnswer);
    }

    let grandTotalPoints = 0;
    let totalQuestionsAnswered = 0;
    const gradedRows: TGradedAnswerRow[] = [];

    for (const section of quizWithStructure.sections) {
      for (const question of section.questions) {
        const result = this.gradeQuestion({
          attemptId,
          sectionType: section.sectionType,
          subItems: question.subItems,
          answerMap,
        });

        grandTotalPoints += result.points;
        totalQuestionsAnswered += result.answeredCount;
        gradedRows.push(...result.rows);
      }
    }

    await this.upsertGradedAnswers(gradedRows);

    // Bài bị thu muộn (tab ngủ, vào lại sau nhiều giờ) vẫn ghi nhận nộp đúng hạn chót, để thời gian
    // làm bài và bảng xếp hạng không bị phình ra.
    const now = new Date();
    const submittedAt =
      quizWithStructure.durationMinutes === null
        ? now
        : new Date(
            Math.min(
              now.getTime(),
              attempt.startedAt.getTime() + quizWithStructure.durationMinutes * 60 * 1000,
            ),
          );
    const maxQuizPoints = parseFloat(quizWithStructure.totalPoints || "150.00");
    const clampedScore =
      !isNaN(maxQuizPoints) && maxQuizPoints > 0
        ? Math.min(grandTotalPoints, maxQuizPoints)
        : grandTotalPoints;
    const finalScore = clampedScore.toFixed(2);

    // Chỉ một request thắng việc chuyển `in_progress` → `submitted`; request đồng thời còn lại
    // trả kết quả đã chốt.
    const [claimed] = await this.database
      .update(examAttempts)
      .set({
        status: "submitted",
        score: finalScore,
        totalAnswered: totalQuestionsAnswered,
        submittedAt,
        updatedAt: submittedAt,
      })
      .where(and(eq(examAttempts.id, attemptId), eq(examAttempts.status, "in_progress")))
      .returning({ id: examAttempts.id });

    if (!claimed) {
      const settled = await this.getAttemptById(attemptId);

      return {
        attemptId,
        score: settled?.score ?? "0.00",
        totalQuestionsAnswered: settled?.totalAnswered ?? 0,
        submittedAt: settled?.submittedAt?.toISOString() ?? submittedAt.toISOString(),
        status: "submitted",
        message: "Bài thi đã được nộp trước đó.",
      };
    }

    return {
      attemptId,
      score: finalScore,
      totalQuestionsAnswered,
      submittedAt: submittedAt.toISOString(),
      status: "submitted",
      message: "Nộp bài thi và chấm điểm thành công.",
    };
  }

  public async getAttemptResult(quizId: string, userId: string): Promise<TAttemptResult> {
    const [attempt] = await this.database
      .select()
      .from(examAttempts)
      .where(and(eq(examAttempts.quizId, quizId), eq(examAttempts.userId, userId)))
      .orderBy(desc(examAttempts.createdAt))
      .limit(1);

    if (!attempt || attempt.status !== "submitted") {
      throw new NotFoundError("Chưa có kết quả làm bài cho đề thi này.");
    }

    const [quiz] = await this.database
      .select()
      .from(quizzes)
      .where(eq(quizzes.id, quizId))
      .limit(1);

    if (!quiz) {
      throw new NotFoundError("Không tìm thấy đề thi.");
    }

    const [{ totalSubItems }] = await this.database
      .select({
        totalSubItems: sql<number>`cast(count(${quizSubItems.id}) as integer)`,
      })
      .from(quizSubItems)
      .innerJoin(quizQuestions, eq(quizSubItems.questionId, quizQuestions.id))
      .innerJoin(quizSections, eq(quizQuestions.sectionId, quizSections.id))
      .where(eq(quizSections.quizId, quiz.id));

    const sectionRows = await this.database
      .select({
        sectionId: quizSections.id,
        title: quizSections.title,
        totalSubItems: sql<number>`cast(count(${quizSubItems.id}) as integer)`,
        correctCount: sql<number>`cast(count(${examAnswers.id}) filter (where ${examAnswers.isCorrect} = true) as integer)`,
      })
      .from(quizSections)
      .innerJoin(quizQuestions, eq(quizQuestions.sectionId, quizSections.id))
      .innerJoin(quizSubItems, eq(quizSubItems.questionId, quizQuestions.id))
      .leftJoin(
        examAnswers,
        and(eq(examAnswers.subItemId, quizSubItems.id), eq(examAnswers.attemptId, attempt.id)),
      )
      .where(eq(quizSections.quizId, quiz.id))
      .groupBy(quizSections.id, quizSections.title, quizSections.orderIndex)
      .orderBy(quizSections.orderIndex);

    const [userInfo] = await this.database
      .select({
        fullName: users.fullName,
        studentCode: studentProfiles.studentCode,
      })
      .from(users)
      .leftJoin(studentProfiles, eq(users.id, studentProfiles.userId))
      .where(eq(users.id, attempt.userId))
      .limit(1);

    const submittedTime = attempt.submittedAt ?? new Date();
    const timeSpentSeconds = Math.max(
      0,
      Math.floor((submittedTime.getTime() - attempt.startedAt.getTime()) / 1000),
    );

    const globalSettings = await this.settingsService.getExamSettings();
    const effectiveShowScoreImmediately =
      quiz.showScoreImmediately ?? globalSettings.showScoreImmediately;

    return {
      attemptId: attempt.id,
      quizId: quiz.id,
      quizTitle: quiz.title,
      studentName: userInfo?.fullName ?? "Thí sinh",
      studentCode: userInfo?.studentCode ?? null,
      score: effectiveShowScoreImmediately ? (attempt.score ?? "0.00") : "---",
      totalPoints: quiz.totalPoints,
      totalAnswered: attempt.totalAnswered,
      totalSubItems,
      startedAt: attempt.startedAt.toISOString(),
      submittedAt: submittedTime.toISOString(),
      durationMinutes: quiz.durationMinutes,
      timeSpentSeconds,
      showScoreImmediately: effectiveShowScoreImmediately,
      allowAnswerReview: quiz.allowAnswerReview,
      // Ẩn số câu đúng khi đề không cho xem điểm ngay (tránh lộ điểm gián tiếp).
      sections: effectiveShowScoreImmediately ? sectionRows : [],
    };
  }

  /**
   * Tra cứu công khai phiếu điểm (quét mã QR). Không cần Session nên chỉ trả dữ liệu tối thiểu: tên
   * rút gọn, không số báo danh, và điểm bị ẩn nếu đề không cho xem điểm ngay.
   */
  public async getCertificate(attemptId: string): Promise<TCertificate> {
    const [row] = await this.database
      .select({
        attempt: examAttempts,
        quiz: quizzes,
        fullName: users.fullName,
      })
      .from(examAttempts)
      .innerJoin(quizzes, eq(examAttempts.quizId, quizzes.id))
      .innerJoin(users, eq(examAttempts.userId, users.id))
      .where(and(eq(examAttempts.id, attemptId), eq(examAttempts.status, "submitted")))
      .limit(1);

    if (!row) {
      throw new NotFoundError("Không tìm thấy phiếu điểm với mã này.");
    }

    const { attempt, quiz, fullName } = row;
    const globalSettings = await this.settingsService.getExamSettings();
    const isScoreVisible = quiz.showScoreImmediately ?? globalSettings.showScoreImmediately;

    return {
      certCode: `CERT-${attempt.id.slice(0, 8).toUpperCase()}`,
      quizId: quiz.id,
      quizTitle: quiz.title,
      studentName: abbreviateFullName(fullName),
      score: isScoreVisible ? (attempt.score ?? "0.00") : "---",
      totalPoints: quiz.totalPoints,
      submittedAt: (attempt.submittedAt ?? attempt.startedAt).toISOString(),
    };
  }

  /**
   * Xem lại đáp án một lượt thi đã nộp. Quyền xem do server quyết định: admin xem tất cả; giáo viên
   * xem học sinh đang học lớp mình dạy; chủ bài chỉ xem khi đề đã bật xem đáp án và không đang làm
   * lần thi lại. Nhân viên không phụ thuộc công tắc của đề.
   */
  public async getAttemptReview({
    attemptId,
    viewer,
  }: {
    attemptId: string;
    viewer: TAttemptReviewViewer;
  }): Promise<TAttemptReview> {
    const [attempt] = await this.database
      .select()
      .from(examAttempts)
      .where(eq(examAttempts.id, attemptId))
      .limit(1);

    if (!attempt || attempt.status !== "submitted") {
      throw new NotFoundError("Chưa có kết quả làm bài để xem lại đáp án.");
    }

    const [quiz] = await this.database
      .select()
      .from(quizzes)
      .where(eq(quizzes.id, attempt.quizId))
      .limit(1);

    if (!quiz) {
      throw new NotFoundError("Không tìm thấy đề thi.");
    }

    const accessAs = await this.resolveReviewAccess({ attempt, quiz, viewer });
    const [student] = await this.database
      .select({
        id: users.id,
        fullName: users.fullName,
        studentCode: studentProfiles.studentCode,
      })
      .from(users)
      .leftJoin(studentProfiles, eq(users.id, studentProfiles.userId))
      .where(eq(users.id, attempt.userId))
      .limit(1);
    const answerRows = await this.database
      .select()
      .from(examAnswers)
      .where(eq(examAnswers.attemptId, attempt.id));
    const answersBySubItem = new Map(answerRows.map((answer) => [answer.subItemId, answer]));
    const structure = await loadQuizStructure(this.database, quiz.id);

    return {
      attemptId: attempt.id,
      quizId: quiz.id,
      quizTitle: quiz.title,
      viewer: accessAs,
      student: {
        id: attempt.userId,
        fullName: student?.fullName ?? "Thí sinh",
        studentCode: student?.studentCode ?? null,
      },
      score: attempt.score,
      totalPoints: quiz.totalPoints,
      submittedAt: (attempt.submittedAt ?? attempt.startedAt).toISOString(),
      sections: structure.map((section) => ({
        sectionId: section.id,
        sectionType: section.sectionType,
        title: section.title,
        questions: section.questions.map((question) =>
          this.buildReviewQuestion({
            question,
            sectionType: section.sectionType,
            answersBySubItem,
          }),
        ),
      })),
    };
  }

  /** Điểm hiển thị do backend tính theo `attempts.scoring.ts`; frontend không tự cộng điểm. */
  private buildReviewQuestion({
    question,
    sectionType,
    answersBySubItem,
  }: {
    question: Awaited<ReturnType<typeof loadQuizStructure>>[number]["questions"][number];
    sectionType: string;
    answersBySubItem: Map<string, typeof examAnswers.$inferSelect>;
  }): TAttemptReview["sections"][number]["questions"][number] {
    const score = scoreQuestion({
      sectionType,
      results: question.subItems.map(
        (subItem) => answersBySubItem.get(subItem.id)?.isCorrect === true,
      ),
    });

    return {
      questionId: question.id,
      contextContent: question.contextContent,
      imageUrl: question.imageUrl,
      points: { earned: score.earned.toFixed(2), max: score.max.toFixed(2) },
      subItems: question.subItems.map((subItem, index) => {
        const answer = answersBySubItem.get(subItem.id);
        const subItemMax = score.subItemMax[index] ?? null;

        return {
          subItemId: subItem.id,
          label: subItem.label,
          content: subItem.content,
          options: subItem.options,
          selectedAnswer: answer?.selectedAnswer ?? null,
          correctAnswer: subItem.correctAnswer,
          acceptableAnswers: subItem.acceptableAnswers,
          explanation: subItem.explanation,
          isCorrect: answer?.isCorrect ?? null,
          pointsEarned:
            subItemMax === null ? null : (answer?.isCorrect ? subItemMax : 0).toFixed(2),
          points: subItemMax === null ? null : subItemMax.toFixed(2),
          isFlagged: answer?.isFlagged ?? false,
        };
      }),
    };
  }

  private async resolveReviewAccess({
    attempt,
    quiz,
    viewer,
  }: {
    attempt: TExamAttempt;
    quiz: { id: string; allowAnswerReview: boolean };
    viewer: TAttemptReviewViewer;
  }): Promise<TAttemptReview["viewer"]> {
    if (viewer.role === "admin") {
      return "staff";
    }

    if (attempt.userId === viewer.id) {
      await this.assertOwnerMayReview({ quiz, userId: viewer.id });

      return "owner";
    }

    if (viewer.role === "teacher" && (await this.teachesStudent(viewer.id, attempt.userId))) {
      return "staff";
    }

    throw new ForbiddenError("Bạn không có quyền xem bài làm này.");
  }

  private async assertOwnerMayReview({
    quiz,
    userId,
  }: {
    quiz: { id: string; allowAnswerReview: boolean };
    userId: string;
  }): Promise<void> {
    if (!quiz.allowAnswerReview) {
      throw new ForbiddenError("Đề thi này chưa mở xem đáp án.");
    }

    const [retake] = await this.database
      .select({ id: examAttempts.id })
      .from(examAttempts)
      .where(
        and(
          eq(examAttempts.quizId, quiz.id),
          eq(examAttempts.userId, userId),
          eq(examAttempts.status, "in_progress"),
        ),
      )
      .limit(1);

    if (retake) {
      throw new ForbiddenError("Bạn đang làm lần thi lại, hãy nộp bài trước khi xem đáp án.");
    }
  }

  private async teachesStudent(teacherId: string, studentId: string): Promise<boolean> {
    const [row] = await this.database
      .select({ id: classTeachers.id })
      .from(classTeachers)
      .innerJoin(classEnrollments, eq(classEnrollments.classId, classTeachers.classId))
      .where(
        and(
          eq(classTeachers.teacherId, teacherId),
          eq(classEnrollments.studentId, studentId),
          isNull(classEnrollments.leftAt),
        ),
      )
      .limit(1);

    return Boolean(row);
  }

  /** Lấy mọi lượt thi của một user cho nhiều đề trong một truy vấn (mới nhất trước). */
  private async loadUserAttemptsByQuiz(
    userId: string | null,
    quizIds: string[],
  ): Promise<Map<string, TExamAttempt[]>> {
    const byQuiz = new Map<string, TExamAttempt[]>();

    if (!userId || quizIds.length === 0) {
      return byQuiz;
    }

    const rows = await queryInChunks({
      ids: quizIds,
      extraParameters: 1,
      run: (chunk) =>
        this.database
          .select()
          .from(examAttempts)
          .where(and(eq(examAttempts.userId, userId), inArray(examAttempts.quizId, chunk)))
          .orderBy(desc(examAttempts.createdAt)),
    });

    for (const row of rows) {
      const bucket = byQuiz.get(row.quizId);

      if (bucket) {
        bucket.push(row);
      } else {
        byQuiz.set(row.quizId, [row]);
      }
    }

    return byQuiz;
  }

  private calculateCooldownRemainingSeconds(
    submittedAttempts: TExamAttempt[],
    cooldownMinutes: number,
  ): number {
    if (submittedAttempts.length === 0 || cooldownMinutes <= 0) {
      return 0;
    }

    const sortedSubmitted = [...submittedAttempts].sort(
      (a, b) => (b.submittedAt?.getTime() ?? 0) - (a.submittedAt?.getTime() ?? 0),
    );
    const lastSubmitted = sortedSubmitted[0];
    if (!lastSubmitted?.submittedAt) {
      return 0;
    }

    const cooldownEnd = lastSubmitted.submittedAt.getTime() + cooldownMinutes * 60 * 1000;

    return Math.max(0, Math.ceil((cooldownEnd - Date.now()) / 1000));
  }

  /**
   * Thu các lượt `in_progress` đã quá hạn (học sinh đóng tab/mất mạng nên frontend không tự nộp).
   * Chạy tuần tự để chỉ dùng một kết nối DB; lượt nào lỗi thì bỏ qua và thử lại ở lần cron sau.
   */
  public async submitExpiredAttempts(
    options: TSubmitExpiredAttemptsOptions = {},
  ): Promise<TSubmitExpiredAttemptsResult> {
    const graceSeconds = options.graceSeconds ?? EXPIRED_ATTEMPT_GRACE_SECONDS;
    const batchSize = options.batchSize ?? EXPIRED_ATTEMPT_BATCH_SIZE;

    const expired = await this.database
      .select({ id: examAttempts.id, userId: examAttempts.userId })
      .from(examAttempts)
      .innerJoin(quizzes, eq(quizzes.id, examAttempts.quizId))
      .where(
        and(
          eq(examAttempts.status, "in_progress"),
          // started_at là epoch mili giây; hạn nộp = bắt đầu + thời lượng đề + thời gian ân hạn.
          sql`${examAttempts.startedAt}
            + (${quizzes.durationMinutes} * 60000)
            + (${graceSeconds} * 1000) < ${Date.now()}`,
        ),
      )
      .orderBy(examAttempts.startedAt)
      .limit(batchSize);

    let submitted = 0;
    let failed = 0;

    for (const attempt of expired) {
      try {
        await this.submitAndGradeAttempt(attempt.id, attempt.userId);
        submitted += 1;
      } catch {
        failed += 1;
      }
    }

    return { found: expired.length, submitted, failed };
  }

  private async getAttemptById(attemptId: string): Promise<TExamAttempt | null> {
    const [attempt] = await this.database
      .select()
      .from(examAttempts)
      .where(eq(examAttempts.id, attemptId))
      .limit(1);

    return attempt ?? null;
  }

  private async assertSubItemsBelongToQuiz(quizId: string, subItemIds: string[]): Promise<void> {
    const rows = await queryInChunks({
      ids: subItemIds,
      extraParameters: 1,
      run: (chunk) =>
        this.database
          .select({ id: quizSubItems.id })
          .from(quizSubItems)
          .innerJoin(quizQuestions, eq(quizSubItems.questionId, quizQuestions.id))
          .innerJoin(quizSections, eq(quizQuestions.sectionId, quizSections.id))
          .where(and(eq(quizSections.quizId, quizId), inArray(quizSubItems.id, chunk))),
    });

    if (rows.length !== subItemIds.length) {
      throw new BadRequestError("Có câu trả lời không thuộc đề thi này.");
    }
  }

  /** Ghi điểm từng câu con theo lô (chia theo giới hạn tham số của D1) thay vì từng dòng một. */
  private async upsertGradedAnswers(rows: TGradedAnswerRow[]): Promise<void> {
    for (const batch of chunkForD1(rows, EXAM_ANSWER_PARAMETERS)) {
      // oxlint-disable-next-line no-await-in-loop -- tuần tự để không vượt kết nối của lambda
      await this.database
        .insert(examAnswers)
        .values(batch)
        .onConflictDoUpdate({
          target: [examAnswers.attemptId, examAnswers.subItemId],
          set: {
            isCorrect: sql`excluded.is_correct`,
            pointsEarned: sql`excluded.points_earned`,
            updatedAt: new Date(),
          },
        });
    }
  }

  private async resolveAttemptStatus(
    attempt: TExamAttempt | null,
    durationMinutes: number,
  ): Promise<{
    attemptStatus: "not_started" | "in_progress" | "submitted";
    attemptId: string | null;
    score: string | null;
    submittedAt: string | null;
    remainingSeconds: number | null;
  }> {
    if (!attempt) {
      return {
        attemptStatus: "not_started",
        attemptId: null,
        score: null,
        submittedAt: null,
        remainingSeconds: null,
      };
    }

    if (attempt.status === "submitted") {
      return {
        attemptStatus: "submitted",
        attemptId: attempt.id,
        score: attempt.score,
        submittedAt: attempt.submittedAt?.toISOString() ?? null,
        remainingSeconds: null,
      };
    }

    const expirationTime = attempt.startedAt.getTime() + durationMinutes * 60 * 1000;

    if (Date.now() <= expirationTime) {
      return {
        attemptStatus: "in_progress",
        attemptId: attempt.id,
        score: null,
        submittedAt: null,
        remainingSeconds: Math.max(0, Math.ceil((expirationTime - Date.now()) / 1000)),
      };
    }

    await this.submitAndGradeAttempt(attempt.id, attempt.userId);
    const updated = await this.getAttemptById(attempt.id);

    return {
      attemptStatus: "submitted",
      attemptId: attempt.id,
      score: updated?.score ?? "0.00",
      submittedAt: updated?.submittedAt?.toISOString() ?? null,
      remainingSeconds: null,
    };
  }

  /**
   * Chấm một câu theo quy tắc điểm cố định ở `attempts.scoring.ts`. Điểm của từng dòng đáp án chỉ
   * để lưu vết: Đúng/Sai chia đều điểm cả câu cho các ý đúng, dạng khác lấy điểm cố định.
   */
  private gradeQuestion({
    attemptId,
    sectionType,
    subItems,
    answerMap,
  }: {
    attemptId: string;
    sectionType: string;
    subItems: Array<typeof quizSubItems.$inferSelect>;
    answerMap: Map<string, string | null>;
  }): { points: number; answeredCount: number; rows: TGradedAnswerRow[] } {
    let answeredCount = 0;
    const rows: TGradedAnswerRow[] = [];

    for (const subItem of subItems) {
      const userAnswer = answerMap.get(subItem.id);

      if (userAnswer) {
        answeredCount++;
      }

      rows.push({
        attemptId,
        subItemId: subItem.id,
        selectedAnswer: userAnswer ?? null,
        isCorrect: this.isSubItemCorrect({ sectionType, subItem, userAnswer }),
        pointsEarned: "0.00",
      });
    }

    const score = scoreQuestion({
      sectionType,
      results: rows.map((row) => row.isCorrect),
    });
    const correctRows = rows.filter((row) => row.isCorrect);

    for (const row of correctRows) {
      row.pointsEarned = (score.earned / correctRows.length).toFixed(2);
    }

    return { points: score.earned, answeredCount, rows };
  }

  private isSubItemCorrect({
    sectionType,
    subItem,
    userAnswer,
  }: {
    sectionType: string;
    subItem: typeof quizSubItems.$inferSelect;
    userAnswer: string | null | undefined;
  }): boolean {
    if (!userAnswer) return false;

    if (sectionType === "true_false") {
      const normalizedUser = normalizeBooleanAnswer(userAnswer);
      const normalizedCorrect = normalizeBooleanAnswer(subItem.correctAnswer);

      return (
        normalizedUser !== null &&
        normalizedCorrect !== null &&
        normalizedUser === normalizedCorrect
      );
    }

    if (sectionType === "short_answer") {
      return isShortAnswerCorrect(userAnswer, subItem.correctAnswer, subItem.acceptableAnswers);
    }

    return (
      String(userAnswer).trim().toUpperCase() ===
      String(subItem.correctAnswer ?? "")
        .trim()
        .toUpperCase()
    );
  }

  private async loadExamRoomSections(quizId: string): Promise<TExamRoomSection[]> {
    const structure = await loadQuizStructure(this.database, quizId);

    // Không gửi đáp án đúng/giải thích xuống học sinh: chỉ chọn các trường được phép.
    return structure.map((section) => ({
      id: section.id,
      sectionType: section.sectionType,
      title: section.title,
      orderIndex: section.orderIndex,
      questions: section.questions.map((question) => ({
        id: question.id,
        orderIndex: question.orderIndex,
        contextContent: question.contextContent,
        imageUrl: question.imageUrl,
        subItems: question.subItems.map((si) => ({
          id: si.id,
          orderIndex: si.orderIndex,
          label: si.label,
          content: si.content,
          options: si.options,
          points: si.points,
        })),
      })),
    }));
  }

  private async loadFullQuizForGrading(quizId: string) {
    const [quiz] = await this.database
      .select({
        totalPoints: quizzes.totalPoints,
        durationMinutes: quizzes.durationMinutes,
      })
      .from(quizzes)
      .where(eq(quizzes.id, quizId))
      .limit(1);

    const sections = await loadQuizStructure(this.database, quizId);

    return {
      totalPoints: quiz?.totalPoints ?? "150.00",
      durationMinutes: quiz?.durationMinutes ?? null,
      sections,
    };
  }
}

export const attemptsService = new AttemptsService();
