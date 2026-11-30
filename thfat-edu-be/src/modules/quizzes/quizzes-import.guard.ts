import { env } from "../../config/env";

export function isExamImportEnabled(): boolean {
  return env.EXAM_IMPORT_ENABLED !== "false";
}

/** Chặn các route import đề PDF khi tính năng đang tắt (trả 503 theo RFC 7807). */
export function assertExamImportEnabled() {
  if (isExamImportEnabled()) {
    return;
  }

  return new Response(
    JSON.stringify({
      type: "about:blank",
      title: "Service Unavailable",
      status: 503,
      detail: "Tính năng import đề thi từ PDF đang tạm thời tắt.",
    }),
    {
      status: 503,
      headers: { "Content-Type": "application/problem+json", "Cache-Control": "no-store" },
    },
  );
}
