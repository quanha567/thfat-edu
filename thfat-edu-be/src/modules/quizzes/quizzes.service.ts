import { and, desc, eq, inArray, isNull, sql } from "drizzle-orm";

import { createModuleLogger } from "../../config/logger";
import { type Database, db } from "../../db";
import { queryInChunks, runBatch } from "../../db/batch";
import { containsAny } from "../../db/like";
import { examAttempts } from "../../db/schema/attempts";
import { quizCodeCounters, quizSections, quizzes, type TQuiz } from "../../db/schema/quizzes";
import { ForbiddenError, NotFoundError } from "../../middlewares/error-handler";
import { nvidiaNimService } from "../../services/ai/nvidia-nim.service";
import { buildRegradePlan, type TRegradePlan } from "../attempts/attempts.regrade";
import { loadQuizCounts, loadQuizStructure } from "./quiz-structure";
import { buildStructurePatch } from "./quiz-structure-patcher";
import { buildStructureInserts } from "./quiz-structure-writer";
import {
  type TCreateQuizInput,
  type TQuizListQuery,
  type TQuizListResponse,
  type TSolveQuestionInput,
  type TSolveQuestionResponse,
  type TUpdateQuizInput,
} from "./quizzes.model";

async function generateQuizCode(executor: Pick<Database, "insert">): Promise<string> {
  const [row] = await executor
    .insert(quizCodeCounters)
    .values({ id: 1, lastValue: 1 })
    .onConflictDoUpdate({
      target: quizCodeCounters.id,
      set: { lastValue: sql`${quizCodeCounters.lastValue} + 1` },
    })
    .returning({ lastValue: quizCodeCounters.lastValue });

  if (!row) {
    throw new Error("Không thể sinh mã đề thi.");
  }

  return `VSAT-${String(row.lastValue).padStart(4, "0")}`;
}

const quizLogger = createModuleLogger("quizzes");

export type TQuizActor = { id: string; role: string };

type TQuizDetail = TQuiz & {
  sections: unknown[];
  hasAttempts: boolean;
  submittedAttemptCount: number;
};

export class QuizzesService {
  constructor(private readonly database: Database = db) {}

  public async listQuizzes(query: TQuizListQuery): Promise<TQuizListResponse> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const offset = (page - 1) * limit;

    const conditions = [isNull(quizzes.deletedAt)];

    if (query.status) {
      conditions.push(eq(quizzes.status, query.status));
    }

    if (query.search) {
      conditions.push(containsAny({ columns: [quizzes.title, quizzes.code], term: query.search }));
    }

    const whereClause = and(...conditions);

    const [totalResult] = await this.database
      .select({ count: sql<number>`count(*)` })
      .from(quizzes)
      .where(whereClause);

    const total = totalResult?.count ?? 0;

    const quizList = await this.database
      .select({
        id: quizzes.id,
        code: quizzes.code,
        title: quizzes.title,
        description: quizzes.description,
        durationMinutes: quizzes.durationMinutes,
        totalPoints: quizzes.totalPoints,
        status: quizzes.status,
        pdfUrl: quizzes.pdfUrl,
        createdAt: quizzes.createdAt,
        updatedAt: quizzes.updatedAt,
      })
      .from(quizzes)
      .where(whereClause)
      .orderBy(desc(quizzes.createdAt))
      .limit(limit)
      .offset(offset);

    const counts = await loadQuizCounts(
      this.database,
      quizList.map((quiz) => quiz.id),
    );

    const attemptRows = await queryInChunks({
      ids: quizList.map((quiz) => quiz.id),
      extraParameters: 1,
      run: (chunk) =>
        this.database
          .select({
            quizId: examAttempts.quizId,
            attemptCount: sql<number>`count(*)`,
          })
          .from(examAttempts)
          .where(and(inArray(examAttempts.quizId, chunk), eq(examAttempts.status, "submitted")))
          .groupBy(examAttempts.quizId),
    });
    const attemptCounts = new Map(attemptRows.map((row) => [row.quizId, row.attemptCount]));

    const items = quizList.map((quiz) => ({
      id: quiz.id,
      code: quiz.code,
      title: quiz.title,
      description: quiz.description,
      durationMinutes: quiz.durationMinutes,
      totalPoints: quiz.totalPoints,
      status: quiz.status,
      pdfUrl: quiz.pdfUrl,
      totalQuestions: counts.get(quiz.id)?.totalQuestions ?? 0,
      totalSubItems: counts.get(quiz.id)?.totalSubItems ?? 0,
      attemptCount: attemptCounts.get(quiz.id) ?? 0,
      createdAt: quiz.createdAt.toISOString(),
      updatedAt: quiz.updatedAt.toISOString(),
    }));

    return {
      items,
      total,
      page,
      limit,
    };
  }

  public async getQuizById(id: string): Promise<TQuizDetail> {
    const [quiz] = await this.database
      .select()
      .from(quizzes)
      .where(and(eq(quizzes.id, id), isNull(quizzes.deletedAt)));

    if (!quiz) {
      throw new NotFoundError("Không tìm thấy đề thi.");
    }

    const sections = await loadQuizStructure(this.database, id);

    return {
      ...quiz,
      ...(await this.countAttempts(id)),
      sections,
    };
  }

  public async createQuiz(input: TCreateQuizInput, userId?: string): Promise<TQuiz> {
    // Mã đề được cấp trước (bộ đếm nguyên tử); nếu batch lỗi thì số đó bị bỏ, chấp nhận khoảng trống.
    const code = await generateQuizCode(this.database);
    const quizId = crypto.randomUUID();

    await runBatch(this.database, [
      this.database.insert(quizzes).values({
        id: quizId,
        code,
        title: input.title,
        description: input.description,
        durationMinutes: input.durationMinutes,
        totalPoints: input.totalPoints ?? "150.00",
        status: input.status ?? "draft",
        pdfUrl: input.pdfUrl,
        allowAnswerReview: input.allowAnswerReview ?? false,
        createdBy: userId,
      }),
      ...buildStructureInserts({
        database: this.database,
        quizId,
        sections: input.sections ?? [],
      }),
    ]);

    const [quiz] = await this.database.select().from(quizzes).where(eq(quizzes.id, quizId));

    if (!quiz) {
      throw new Error("Không thể tạo đề thi.");
    }

    return quiz;
  }

  public async updateQuiz(id: string, input: TUpdateQuizInput, actor?: TQuizActor) {
    const [existing] = await this.database
      .select()
      .from(quizzes)
      .where(and(eq(quizzes.id, id), isNull(quizzes.deletedAt)));

    if (!existing) {
      throw new NotFoundError("Không tìm thấy đề thi để cập nhật.");
    }

    const totalPoints = input.totalPoints ?? existing.totalPoints;
    const { statements, regradedAttemptCount } = input.sections
      ? await this.planStructureUpdate({
          quizId: id,
          sections: input.sections,
          totalPoints,
          actor,
        })
      : { statements: [], regradedAttemptCount: 0 };

    await runBatch(this.database, [
      this.database
        .update(quizzes)
        .set({
          title: input.title ?? existing.title,
          description: input.description !== undefined ? input.description : existing.description,
          durationMinutes: input.durationMinutes ?? existing.durationMinutes,
          totalPoints,
          status: input.status ?? existing.status,
          pdfUrl: input.pdfUrl !== undefined ? input.pdfUrl : existing.pdfUrl,
          allowAnswerReview: input.allowAnswerReview ?? existing.allowAnswerReview,
          updatedAt: new Date(),
        })
        .where(eq(quizzes.id, id)),
      ...statements,
    ]);

    if (regradedAttemptCount > 0) {
      quizLogger.info(
        { userId: actor?.id, quizId: id, regradedAttemptCount },
        "Đã chấm lại bài sau khi đổi đáp án",
      );
    }

    return this.getQuizById(id);
  }

  /**
   * Đề chưa có bài làm thì thay toàn bộ cấu trúc. Đã có bài làm thì chỉ cập nhật tại chỗ (xoá rồi
   * tạo lại sẽ cascade mất câu trả lời), đổi đáp án là quyền của admin và kéo theo chấm lại.
   */
  private async planStructureUpdate({
    quizId,
    sections,
    totalPoints,
    actor,
  }: {
    quizId: string;
    sections: NonNullable<TUpdateQuizInput["sections"]>;
    totalPoints: string;
    actor: TQuizActor | undefined;
  }): Promise<TRegradePlan> {
    const { hasAttempts } = await this.countAttempts(quizId);

    if (!hasAttempts) {
      return {
        statements: [
          this.database.delete(quizSections).where(eq(quizSections.quizId, quizId)),
          ...buildStructureInserts({ database: this.database, quizId, sections }),
        ],
        regradedAttemptCount: 0,
      };
    }

    const patch = buildStructurePatch({
      database: this.database,
      stored: await loadQuizStructure(this.database, quizId),
      sections,
    });

    if (patch.rekeyedQuestions.length === 0) {
      return { statements: patch.statements, regradedAttemptCount: 0 };
    }

    if (actor?.role !== "admin") {
      throw new ForbiddenError(
        "Đề thi đã có học sinh làm bài, chỉ quản trị viên mới được đổi đáp án.",
      );
    }

    const regrade = await buildRegradePlan({
      database: this.database,
      quizId,
      questions: patch.rekeyedQuestions,
      totalPoints,
    });

    return {
      statements: [...patch.statements, ...regrade.statements],
      regradedAttemptCount: regrade.regradedAttemptCount,
    };
  }

  private async countAttempts(quizId: string) {
    const [row] = await this.database
      .select({
        total: sql<number>`count(*)`,
        submitted: sql<number>`count(case when ${examAttempts.status} = 'submitted' then 1 end)`,
      })
      .from(examAttempts)
      .where(eq(examAttempts.quizId, quizId));

    return { hasAttempts: (row?.total ?? 0) > 0, submittedAttemptCount: row?.submitted ?? 0 };
  }

  public async deleteQuiz(id: string): Promise<{ success: boolean }> {
    const [existing] = await this.database
      .select()
      .from(quizzes)
      .where(and(eq(quizzes.id, id), isNull(quizzes.deletedAt)));

    if (!existing) {
      throw new NotFoundError("Không tìm thấy đề thi để xóa.");
    }

    await this.database.update(quizzes).set({ deletedAt: new Date() }).where(eq(quizzes.id, id));

    return { success: true };
  }

  public async solveQuestion(input: TSolveQuestionInput): Promise<TSolveQuestionResponse> {
    return nvidiaNimService.solveExamQuestion(input);
  }
}
