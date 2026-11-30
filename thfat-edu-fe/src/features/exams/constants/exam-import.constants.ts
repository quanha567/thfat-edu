/**
 * Tính năng import đề từ PDF. Bản build Cloudflare đặt `NEXT_PUBLIC_EXAM_IMPORT_ENABLED=false` để
 * ẩn tab AI; biến này được nhúng lúc build nên code import bị loại khỏi bundle.
 */
export const EXAM_IMPORT_ENABLED = process.env.NEXT_PUBLIC_EXAM_IMPORT_ENABLED !== "false";
