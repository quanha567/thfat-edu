import { sql } from "drizzle-orm";

import { type Database, db as defaultDb } from "../../db";
import {
  type TLeaderboardItem,
  type TLeaderboardQuery,
  type TLeaderboardQuizzesQuery,
  type TLeaderboardQuizzesResponse,
  type TLeaderboardResponse,
} from "./leaderboard.model";

type TRankedUserRow = {
  rank: string | number;
  user_id: string;
  full_name: string;
  avatar_url: string | null;
  gender?: string | null;
  school_name: string | null;
  total_score: string | number;
  total_duration_seconds: string | number;
};

type TQuizRow = {
  id: string;
  code: string;
  title: string;
  participant_count: string | number;
};

type TCountRow = { count: string | number };

const MAX_PAGE_SIZE = 50;
const DEFAULT_PAGE_SIZE = 10;

function extractRows<TRow>(result: unknown): TRow[] {
  if (Array.isArray(result)) return result as TRow[];
  if (
    result &&
    typeof result === "object" &&
    "rows" in result &&
    Array.isArray((result as { rows: unknown }).rows)
  ) {
    return (result as { rows: TRow[] }).rows;
  }

  return [];
}

function mapRowToLeaderboardItem(row: TRankedUserRow): TLeaderboardItem {
  return {
    rank: Number(row.rank),
    userId: row.user_id,
    fullName: row.full_name,
    avatarUrl: row.avatar_url,
    gender: (row.gender as "male" | "female" | "other") || null,
    schoolName: row.school_name,
    totalScore: Number(row.total_score),
    totalDurationSeconds: Number(row.total_duration_seconds),
  };
}

/**
 * Bảng vinh danh theo đề: mỗi học sinh một dòng, lấy lượt tốt nhất của đề. Thứ tự: điểm cao → làm
 * nhanh → nộp sớm → user_id (để phân trang ổn định). Chỉ tính đề đã published/archived, chưa xóa
 * mềm; bỏ lượt không trả lời câu nào.
 */
function buildQuizRankQuery(quizId: string) {
  return sql`
    WITH eligible_quiz AS (
      SELECT q.id FROM quizzes q
      WHERE q.id = ${quizId}::uuid AND q.deleted_at IS NULL AND q.status IN ('published', 'archived')
    ),
    best_attempt AS (
      SELECT DISTINCT ON (ea.user_id)
        ea.user_id,
        COALESCE(ea.score::numeric, 0) AS best_score,
        GREATEST(0, EXTRACT(EPOCH FROM (ea.submitted_at - ea.started_at))) AS best_duration,
        ea.submitted_at
      FROM exam_attempts ea
      JOIN eligible_quiz eq ON eq.id = ea.quiz_id
      WHERE ea.status = 'submitted' AND ea.total_answered > 0
      ORDER BY ea.user_id,
        COALESCE(ea.score::numeric, 0) DESC,
        GREATEST(0, EXTRACT(EPOCH FROM (ea.submitted_at - ea.started_at))) ASC,
        ea.submitted_at ASC
    ),
    ranked_users AS (
      SELECT
        ROW_NUMBER() OVER (
          ORDER BY ba.best_score DESC, ba.best_duration ASC, ba.submitted_at ASC, ba.user_id ASC
        ) AS rank,
        ba.user_id, u.full_name, u.avatar_url, u.gender, sp.school_name,
        ba.best_score AS total_score, ba.best_duration::integer AS total_duration_seconds
      FROM best_attempt ba
      JOIN users u ON u.id = ba.user_id
      LEFT JOIN student_profiles sp ON sp.user_id = ba.user_id
      WHERE u.is_active = true AND u.role = 'student'
    )
  `;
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
    const baseQuery = buildQuizRankQuery(quizId);

    const countResult = await this.db.execute(sql`
      ${baseQuery}
      SELECT COUNT(*)::text AS count FROM ranked_users;
    `);
    const total = Number(extractRows<TCountRow>(countResult)[0]?.count ?? "0");

    const itemsResult = await this.db.execute(sql`
      ${baseQuery}
      SELECT * FROM ranked_users ORDER BY rank ASC LIMIT ${limit} OFFSET ${offset};
    `);
    const items = extractRows<TRankedUserRow>(itemsResult).map(mapRowToLeaderboardItem);

    let myRank: TLeaderboardItem | null = null;
    if (currentUserId) {
      const myRankResult = await this.db.execute(sql`
        ${baseQuery}
        SELECT * FROM ranked_users WHERE user_id = ${currentUserId}::uuid LIMIT 1;
      `);
      const myRankRow = extractRows<TRankedUserRow>(myRankResult)[0];
      myRank = myRankRow ? mapRowToLeaderboardItem(myRankRow) : null;
    }

    return { items, total, myRank, page, limit };
  }

  /** Danh sách đề cho ô select: đề hợp lệ có ít nhất một bài nộp hợp lệ, mới nhất trước. */
  public async listQuizzes(query: TLeaderboardQuizzesQuery): Promise<TLeaderboardQuizzesResponse> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 100));
    const offset = (page - 1) * limit;

    const baseQuery = sql`
      WITH quiz_participants AS (
        SELECT q.id, q.code, q.title, q.created_at, COUNT(DISTINCT ea.user_id) AS participant_count
        FROM quizzes q
        JOIN exam_attempts ea ON ea.quiz_id = q.id
          AND ea.status = 'submitted' AND ea.total_answered > 0
        JOIN users u ON u.id = ea.user_id AND u.is_active = true AND u.role = 'student'
        WHERE q.deleted_at IS NULL AND q.status IN ('published', 'archived')
        GROUP BY q.id
      )
    `;

    const countResult = await this.db.execute(sql`
      ${baseQuery}
      SELECT COUNT(*)::text AS count FROM quiz_participants;
    `);
    const total = Number(extractRows<TCountRow>(countResult)[0]?.count ?? "0");

    const itemsResult = await this.db.execute(sql`
      ${baseQuery}
      SELECT id, code, title, participant_count::text AS participant_count
      FROM quiz_participants
      ORDER BY created_at DESC, id ASC
      LIMIT ${limit} OFFSET ${offset};
    `);
    const items = extractRows<TQuizRow>(itemsResult).map((row) => ({
      id: row.id,
      code: row.code,
      title: row.title,
      participantCount: Number(row.participant_count),
    }));

    return { items, total, page, limit };
  }
}
