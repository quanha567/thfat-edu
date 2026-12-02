export const MEDIA_ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

export const MEDIA_MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

/** Tiền tố đầu tiên của key trong R2 (ADR 0007). */
export const MEDIA_CATEGORIES = ["avatars", "articles", "quizzes"] as const;

export type TMediaCategory = (typeof MEDIA_CATEGORIES)[number];
