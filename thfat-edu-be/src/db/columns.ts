import { sql, type SQL } from "drizzle-orm";
import { check, customType, integer, text, type SQLiteColumn } from "drizzle-orm/sqlite-core";

/**
 * Kiểu cột dùng chung cho schema D1 (ADR 0007). Mục tiêu: giữ nguyên kiểu dữ liệu mà service đang
 * thấy khi còn dùng Postgres (uuid là chuỗi, thời gian là `Date`, số thập phân là chuỗi), để việc
 * đổi dialect không kéo theo sửa logic nghiệp vụ.
 */

/** Khóa chính uuid, sinh ở ứng dụng vì SQLite không có `gen_random_uuid()`. */
export function uuidPrimaryKey(name = "id") {
  return text(name)
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());
}

export function uuidColumn(name: string) {
  return text(name);
}

/** Thời gian lưu dạng epoch ms, đọc ra là `Date`. */
export function timestampColumn(name: string) {
  return integer(name, { mode: "timestamp_ms" });
}

export function createdAtColumn(name = "created_at") {
  return timestampColumn(name)
    .notNull()
    .$defaultFn(() => new Date());
}

export function updatedAtColumn(name = "updated_at") {
  return createdAtColumn(name);
}

/**
 * Số thập phân cố định: lưu `REAL` (để SQL tính toán được) nhưng đọc ra chuỗi với `scale` chữ số,
 * giống kiểu `numeric` của Postgres.
 */
export function decimalColumn(name: string, scale: number) {
  return customType<{ data: string; driverData: number }>({
    dataType: () => "real",
    fromDriver: (value) => Number(value).toFixed(scale),
    toDriver: (value) => Number(value),
  })(name);
}

export function booleanColumn(name: string) {
  return integer(name, { mode: "boolean" });
}

export function jsonColumn<TValue>(name: string) {
  return text(name, { mode: "json" }).$type<TValue>();
}

/** Thay `pgEnum`: cột `text` có kiểu liệt kê, kèm `CHECK` bằng `enumCheck`. */
export function enumType<const TValues extends readonly [string, ...string[]]>(
  name: string,
  values: TValues,
) {
  const column = (columnName: string) => text(columnName, { enum: values });

  return Object.assign(column, { enumName: name, enumValues: values });
}

type TEnumCheckOptions = {
  name: string;
  column: SQLiteColumn;
  values: readonly string[];
};

export function enumCheck({ name, column, values }: TEnumCheckOptions) {
  // DDL không nhận tham số ràng buộc, nên nhúng literal (giá trị là hằng của ứng dụng, không phải input).
  const list: SQL = sql.join(
    values.map((value) => sql.raw(`'${value.replaceAll("'", "''")}'`)),
    sql`, `,
  );

  return check(name, sql`${column} in (${list})`);
}
