import { sql } from "drizzle-orm";

import { type Database } from "../../db";

export const STUDENT_CODE_PREFIX = "VSAT";
export const STUDENT_CODE_TIME_ZONE = "Asia/Ho_Chi_Minh";

const SEQUENCE_PAD_LENGTH = 4;

/** Thứ cần để chạy SQL: `db` hoặc một transaction của nó. */
export type TStudentCodeExecutor = Pick<Database, "execute">;

export type TFormatStudentCodeOptions = {
  year: number;
  sequence: number;
};

export function formatStudentCode({ year, sequence }: TFormatStudentCodeOptions): string {
  return `${STUDENT_CODE_PREFIX}-${year}-${String(sequence).padStart(SEQUENCE_PAD_LENGTH, "0")}`;
}

/** Năm dương lịch theo giờ Việt Nam, để mã không lệch năm quanh giao thừa. */
export function resolveRegistrationYear(now: Date = new Date()): number {
  const year = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    timeZone: STUDENT_CODE_TIME_ZONE,
  }).format(now);

  return Number(year);
}

/**
 * Cấp Student Code kế tiếp. Bộ đếm tăng nguyên tử nên hai lượt đăng ký đồng thời không trùng STT;
 * gọi trong cùng transaction tạo User để rollback thì STT bị bỏ (chấp nhận khoảng trống).
 */
export async function issueStudentCode(
  executor: TStudentCodeExecutor,
  now: Date = new Date(),
): Promise<string> {
  const year = resolveRegistrationYear(now);

  const rows = await executor.execute<{ last_value: number }>(sql`
    INSERT INTO student_code_counters (year, last_value)
    VALUES (${year}, 1)
    ON CONFLICT (year) DO UPDATE SET last_value = student_code_counters.last_value + 1
    RETURNING last_value
  `);
  const sequence = rows[0]?.last_value;

  if (sequence === undefined) {
    throw new Error("Không thể cấp mã học sinh.");
  }

  return formatStudentCode({ year, sequence });
}
