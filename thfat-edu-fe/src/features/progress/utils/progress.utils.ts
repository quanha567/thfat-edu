import { type TPartTrendData } from "@/components/progress";

import { PROGRESS_PART_LABELS, PROGRESS_PART_ORDER } from "../constants/progress.constants";
import { type TProgressTrendItem } from "../types";

/**
 * Chuyển danh sách đề (cũ → mới) thành dữ liệu cho biểu đồ từng phần. Đề không có phần đó hoặc chưa
 * công bố điểm để trống (`null`), không vẽ 0; phần không đề nào có thì bỏ hẳn.
 */
export function toPartTrends(trend: TProgressTrendItem[]): TPartTrendData[] {
  return PROGRESS_PART_ORDER.flatMap((sectionType) => {
    const points = trend.map((item) => {
      const part = item.scoreVisible
        ? item.parts.find((candidate) => candidate.sectionType === sectionType)
        : undefined;

      return part ? { earned: part.earned, max: part.max } : null;
    });

    if (points.every((point) => point === null)) return [];

    return [{ key: sectionType, label: PROGRESS_PART_LABELS[sectionType], points }];
  });
}

export function formatScore(value: number): string {
  return String(Number(value.toFixed(2)));
}

export function formatSubmittedDate(iso: string): string {
  return new Date(iso).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
}
