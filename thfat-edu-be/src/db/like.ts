import { or, type SQL, sql, type SQLWrapper } from "drizzle-orm";

const LIKE_SPECIAL_CHARS = /[\\%_]/g;

/** Escape dấu gạch chéo ngược, % và _ để chuỗi người dùng nhập khớp theo nghĩa đen trong LIKE. */
export function escapeLike(value: string): string {
  return value.replace(LIKE_SPECIAL_CHARS, (char) => `\\${char}`);
}

/** Tạo mẫu `%từ khoá%` an toàn cho LIKE. */
export function containsPattern(value: string): string {
  return `%${escapeLike(value.trim())}%`;
}

function capitalizeWords(value: string): string {
  return value.replace(/(^|\s)(\S)/gu, (_match, space: string, char: string) => {
    return `${space}${char.toLocaleUpperCase("vi")}`;
  });
}

/**
 * SQLite chỉ so khớp không phân biệt hoa thường với ASCII, còn chữ có dấu (Đ, Á, Ư...) thì không.
 * Vì vậy thử thêm các biến thể thường gặp: nguyên văn, chữ thường, Viết Hoa Mỗi Từ, CHỮ HOA.
 */
function searchVariants(term: string): string[] {
  const trimmed = term.trim();
  const variants = [
    trimmed,
    trimmed.toLocaleLowerCase("vi"),
    capitalizeWords(trimmed.toLocaleLowerCase("vi")),
    trimmed.toLocaleUpperCase("vi"),
  ];

  return [...new Set(variants)];
}

/** Điều kiện "chứa từ khoá" trên một hay nhiều cột, thay cho `ilike` của Postgres. */
export function containsAny({ columns, term }: { columns: SQLWrapper[]; term: string }): SQL {
  const conditions = columns.flatMap((column) =>
    searchVariants(term).map(
      (variant) => sql`${column} LIKE ${containsPattern(variant)} ESCAPE '\\'`,
    ),
  );

  return or(...conditions) as SQL;
}
