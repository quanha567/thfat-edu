import { and, asc, count, countDistinct, desc, eq, gt, inArray, isNull, sql } from "drizzle-orm";

import { type Database, db as defaultDb } from "../../db";
import { examAttempts, quizzes, studentProfiles, users } from "../../db/schema";
import {
  type TLeaderboardItem,
  type TLeaderboardQuery,
  type TLeaderboardQuizzesQuery,
  type TLeaderboardQuizzesResponse,
  type TLeaderboardResponse,
} from "./leaderboard.model";

const MAX_PAGE_SIZE = 50;
const DEFAULT_PAGE_SIZE = 10;
const RANKED_QUIZ_STATUSES = ["published", "archived"] as const;

// Thời gian làm bài tính bằng giây, từ hai mốc epoch mili giây; không âm.
const DURATION_SECONDS = sql`max(0, (${examAttempts.submittedAt} - ${examAttempts.startedAt}) / 1000)`;
const BEST_SCORE = sql`coalesce(${examAttempts.score}, 0)`;

/**
 * Bảng vinh danh theo đề: mỗi học sinh một dòng, lấy lượt tốt nhất của đề. Thứ tự: điểm cao → làm
 * nhanh → nộp sớm → user_id (để phân trang ổn định). Chỉ tính đề đã published/archived, chưa xóa
 * mềm; bỏ lượt không trả lời câu nào.
 */
function buildRankedUsers({ database, quizId }: { database: Database; quizId: string }) {
  const bestAttempt = database.$with("best_attempt").as(
    database
      .select({
        userId: examAttempts.userId,
        bestScore: sql<number>`${BEST_SCORE}`.as("best_score"),
        bestDuration: sql<number>`${DURATION_SECONDS}`.as("best_duration"),
        submittedAt: examAttempts.submittedAt,
        attemptRank: sql<number>`row_number() over (
          partition by ${examAttempts.userId}
          order by ${BEST_SCORE} desc, ${DURATION_SECONDS} asc, ${examAttempts.submittedAt} asc
        )`.as("attempt_rank"),
      })
      .from(examAttempts)
      .innerJoin(quizzes, eq(quizzes.id, examAttempts.quizId))
      .where(
        and(
          eq(quizzes.id, quizId),
          isNull(quizzes.deletedAt),
          inArray(quizzes.status, [...RANKED_QUIZ_STATUSES]),
          eq(examAttempts.status, "submitted"),
          gt(examAttempts.totalAnswered, 0),
        ),
      ),
  );

  return database.$with("ranked_users").as(
    database
      .with(bestAttempt)
      .select({
        rank: sql<number>`row_number() over (
          order by ${bestAttempt.bestScore} desc, ${bestAttempt.bestDuration} asc,
            ${bestAttempt.submittedAt} asc, ${bestAttempt.userId} asc
        )`.as("rank"),
        userId: bestAttempt.userId,
        fullName: users.fullName,
        avatarUrl: users.avatarUrl,
        gender: users.gender,
        schoolName: studentProfiles.schoolName,
        totalScore: sql<number>`${bestAttempt.bestScore}`.as("total_score"),
        totalDurationSeconds: sql<number>`cast(${bestAttempt.bestDuration} as integer)`.as(
          "total_duration_seconds",
        ),
      })
      .from(bestAttempt)
      .innerJoin(users, eq(users.id, bestAttempt.userId))
      .leftJoin(studentProfiles, eq(studentProfiles.userId, bestAttempt.userId))
      .where(
        and(eq(bestAttempt.attemptRank, 1), eq(users.isActive, true), eq(users.role, "student")),
      ),
  );
}

type TRankedRow = {
  rank: number;
  userId: string;
  fullName: string;
  avatarUrl: string | null;
  gender: "male" | "female" | "other" | null;
  schoolName: string | null;
  totalScore: number;
  totalDurationSeconds: number;
};

function mapRowToLeaderboardItem(row: TRankedRow): TLeaderboardItem {
  return {
    rank: Number(row.rank),
    userId: row.userId,
    fullName: row.fullName,
    avatarUrl: row.avatarUrl,
    gender: row.gender || null,
    schoolName: row.schoolName,
    totalScore: Number(row.totalScore),
    totalDurationSeconds: Number(row.totalDurationSeconds),
  };
}

/**
 * Rút gọn họ tên cho khách: giữ từ đầu và từ cuối, các từ giữa chỉ còn chữ cái đầu ("Nguyễn Thành
 * Công" → "Nguyễn T. Công"). Tên một hoặc hai từ giữ nguyên.
 */
export function abbreviateFullName(fullName: string): string {
  const words = fullName.trim().split(/\s+/).filter(Boolean);

  if (words.length <= 2) return words.join(" ");

  const first = words[0];
  const last = words[words.length - 1];
  const middle = words.slice(1, -1).map((word) => `${Array.from(word)[0]}.`);

  return [first, ...middle, last].join(" ");
}

/** Khách không có Session: rút gọn tên và ẩn trường (xem GLOSSARY: Bảng vinh danh). */
function maskForGuest(item: TLeaderboardItem): TLeaderboardItem {
  return { ...item, fullName: abbreviateFullName(item.fullName), schoolName: null };
}

export class LeaderboardService {
  constructor(private readonly db: Database = defaultDb) {}

  public async getQuizLeaderboard(
    quizId: string,
    query: TLeaderboardQuery,
    currentUserId?: string,
  ): Promise<TLeaderboardResponse> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(MAX_PAGE_SIZE, Math.max(1, query.limit ?? DEFAULT_PAGE_SIZE));
    const offset = (page - 1) * limit;
    const ranked = buildRankedUsers({ database: this.db, quizId });

    const [countRow] = await this.db.with(ranked).select({ total: count() }).from(ranked);
    const total = Number(countRow?.total ?? 0);

    const rows = await this.db
      .with(ranked)
      .select()
      .from(ranked)
      .orderBy(asc(ranked.rank))
      .limit(limit)
      .offset(offset);
    const mapped = rows.map(mapRowToLeaderboardItem);
    const items = currentUserId ? mapped : mapped.map(maskForGuest);

    let myRank: TLeaderboardItem | null = null;

    if (currentUserId) {
      const [myRankRow] = await this.db
        .with(ranked)
        .select()
        .from(ranked)
        .where(eq(ranked.userId, currentUserId))
        .limit(1);

      myRank = myRankRow ? mapRowToLeaderboardItem(myRankRow) : null;
    }

    return { items, total, myRank, page, limit };
  }

  /** Danh sách đề cho ô select: đề hợp lệ có ít nhất một bài nộp hợp lệ, mới nhất trước. */
  public async listQuizzes(query: TLeaderboardQuizzesQuery): Promise<TLeaderboardQuizzesResponse> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 100));
    const offset = (page - 1) * limit;

    const participants = this.db.$with("quiz_participants").as(
      this.db
        .select({
          id: quizzes.id,
          code: quizzes.code,
          title: quizzes.title,
          createdAt: quizzes.createdAt,
          participantCount: countDistinct(examAttempts.userId).as("participant_count"),
        })
        .from(quizzes)
        .innerJoin(
          examAttempts,
          and(
            eq(examAttempts.quizId, quizzes.id),
            eq(examAttempts.status, "submitted"),
            gt(examAttempts.totalAnswered, 0),
          ),
        )
        .innerJoin(
          users,
          and(
            eq(users.id, examAttempts.userId),
            eq(users.isActive, true),
            eq(users.role, "student"),
          ),
        )
        .where(and(isNull(quizzes.deletedAt), inArray(quizzes.status, [...RANKED_QUIZ_STATUSES])))
        .groupBy(quizzes.id),
    );

    const [countRow] = await this.db
      .with(participants)
      .select({ total: count() })
      .from(participants);
    const total = Number(countRow?.total ?? 0);

    const rows = await this.db
      .with(participants)
      .select()
      .from(participants)
      .orderBy(desc(participants.createdAt), asc(participants.id))
      .limit(limit)
      .offset(offset);

    const items = rows.map((row) => ({
      id: row.id,
      code: row.code,
      title: row.title,
      participantCount: Number(row.participantCount),
    }));

    return { items, total, page, limit };
  }
}
