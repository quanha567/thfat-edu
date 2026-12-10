import { type TClassStatus, type TClassStatusFilter, type TClassTeacherRole } from "./types";

export const DEFAULT_CLASS_PAGE_SIZE = 20;
export const CLASS_CODE_PATTERN = /^[A-Za-z0-9]{1,20}$/;

export const CLASS_STATUS_LABELS: Record<TClassStatus, string> = {
  active: "Đang mở",
  closed: "Đã đóng",
};

export const CLASS_STATUS_FILTER_OPTIONS: {
  value: TClassStatusFilter;
  label: string;
}[] = [
  { value: "all", label: "Tất cả trạng thái" },
  { value: "active", label: CLASS_STATUS_LABELS.active },
  { value: "closed", label: CLASS_STATUS_LABELS.closed },
];

export function getDefaultAcademicYear(now: Date = new Date()): number {
  // Năm học bắt đầu từ tháng 8: trước đó vẫn thuộc năm học của năm trước.
  return now.getMonth() >= 7 ? now.getFullYear() : now.getFullYear() - 1;
}

export function formatAcademicYear(year: number): string {
  return `${year}–${year + 1}`;
}

export const CLASS_TEACHER_ROLE_LABELS: Record<TClassTeacherRole, string> = {
  lead: "Giáo viên chính",
  assistant: "Trợ giảng",
};

/** Thứ trong tuần theo quy ước của API: 1 = thứ Hai … 7 = Chủ nhật. */
export const DAY_OF_WEEK_OPTIONS: {
  value: number;
  label: string;
  short: string;
}[] = [
  { value: 1, label: "Thứ Hai", short: "T2" },
  { value: 2, label: "Thứ Ba", short: "T3" },
  { value: 3, label: "Thứ Tư", short: "T4" },
  { value: 4, label: "Thứ Năm", short: "T5" },
  { value: 5, label: "Thứ Sáu", short: "T6" },
  { value: 6, label: "Thứ Bảy", short: "T7" },
  { value: 7, label: "Chủ nhật", short: "CN" },
];

export function getDayLabel(dayOfWeek: number): string {
  return DAY_OF_WEEK_OPTIONS.find((option) => option.value === dayOfWeek)?.label ?? "";
}
