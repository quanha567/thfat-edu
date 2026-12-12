import { and, count, desc, eq, type SQL } from "drizzle-orm";

import { type Database, db as defaultDb } from "../../db";
import { containsAny } from "../../db/like";
import { examAttempts, quizzes, users } from "../../db/schema";
import { NotFoundError } from "../../middlewares/error-handler";
import {
  progressService as defaultProgressService,
  type ProgressService,
  type TProgressResponse,
} from "../progress";
import {
  type TListStudentAttemptsQuery,
  type TPaginatedStudentAttempts,
  type TStudentAttempt,
} from "./students.model";

export type TListStudentAttemptsOptions = {
  studentId: string;
  query: TListStudentAttemptsQuery;
};

type TAttemptRow = {
  attempt: typeof examAttempts.$inferSelect;
  code: string;
  title: string;
  totalPoints: string;
};

function formatAttempt({ attempt, code, title, totalPoints }: TAttemptRow): TStudentAttempt {
  const submittedAt = attempt.status === "submitted" ? attempt.submittedAt : null;

  return {
    attemptId: attempt.id,
    quizId: attempt.quizId,
    code,
    title,
    status: attempt.status,
    startedAt: attempt.startedAt.toISOString(),
    submittedAt: submittedAt?.toISOString() ?? null,
    durationSeconds: submittedAt
      ? Math.round((submittedAt.getTime() - attempt.startedAt.getTime()) / 1000)
      : null,
    totalAnswered: attempt.totalAnswered,
    score: submittedAt ? Number(attempt.score ?? 0) : null,
    totalPoints: Number(totalPoints),
  };
}

export class StudentsService {
  constructor(
    private readonly database: Database = defaultDb,
    private readonly progressService: ProgressService = defaultProgressService,
  ) {}

  /** Tiến trình luyện đề như học sinh thấy, nhưng gồm cả điểm chưa công bố. */
  public async getProgress({ studentId }: { studentId: string }): Promise<TProgressResponse> {
    await this.assertStudent(studentId);

    return this.progressService.getProgress({ userId: studentId, revealHiddenScores: true });
  }

  /** Toàn bộ lượt làm, kể cả đang làm, bỏ dở và nộp trắng; mới bắt đầu nhất ở trên. */
  public async listAttempts({
    studentId,
    query,
  }: TListStudentAttemptsOptions): Promise<TPaginatedStudentAttempts> {
    await this.assertStudent(studentId);

    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const search = query.search?.trim();
    const conditions: SQL[] = [eq(examAttempts.userId, studentId)];

    if (search) {
      conditions.push(containsAny({ columns: [quizzes.code, quizzes.title], term: search }));
    }

    const rows = await this.database
      .select({
        attempt: examAttempts,
        code: quizzes.code,
        title: quizzes.title,
        totalPoints: quizzes.totalPoints,
      })
      .from(examAttempts)
      .innerJoin(quizzes, eq(quizzes.id, examAttempts.quizId))
      .where(and(...conditions))
      .orderBy(desc(examAttempts.startedAt))
      .limit(limit)
      .offset((page - 1) * limit);
    const [totals] = await this.database
      .select({ total: count() })
      .from(examAttempts)
      .innerJoin(quizzes, eq(quizzes.id, examAttempts.quizId))
      .where(and(...conditions));

    return { items: rows.map(formatAttempt), total: totals?.total ?? 0, page, limit };
  }

  private async assertStudent(userId: string): Promise<void> {
    const [user] = await this.database
      .select({ role: users.role })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (user?.role !== "student") {
      throw new NotFoundError("Không tìm thấy học sinh.");
    }
  }
}
