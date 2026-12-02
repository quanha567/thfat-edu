import { sql } from "drizzle-orm";

import { type Database } from "../../db";
import { studentCodeCounters } from "../../db/schema/classes";

export const STUDENT_CODE_PREFIX = "VSAT";
export const STUDENT_CODE_TIME_ZONE = "Asia/Ho_Chi_Minh";

const SEQUENCE_PAD_LENGTH = 4;

/** Thứ cần để cấp mã: chỉ cần `insert` của `db`. */
export type TStudentCodeExecutor = Pick<Database, "insert">;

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
 * Cấp Student Code kế tiếp. Bộ đếm tăng nguyên tử (một câu INSERT ... ON CONFLICT ... RETURNING)
 * nên hai lượt đăng ký đồng thời không trùng STT. D1 không có transaction tương tác nên mã được cấp
 * trước khi tạo User; nếu bước sau lỗi thì STT bị bỏ (chấp nhận khoảng trống).
 */
export async function issueStudentCode(
  executor: TStudentCodeExecutor,
  now: Date = new Date(),
): Promise<string> {
  const year = resolveRegistrationYear(now);

  const [row] = await executor
    .insert(studentCodeCounters)
    .values({ year, lastValue: 1 })
    .onConflictDoUpdate({
      target: studentCodeCounters.year,
      set: { lastValue: sql`${studentCodeCounters.lastValue} + 1` },
    })
    .returning({ lastValue: studentCodeCounters.lastValue });

  if (!row) {
    throw new Error("Không thể cấp mã học sinh.");
  }

  return formatStudentCode({ year, sequence: row.lastValue });
}
