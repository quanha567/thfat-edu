import { type TProgressSectionType } from "../types";

/** Thứ tự và tên hiển thị các phần của đề V-SAT, khớp khối minh họa trên trang chủ. */
export const PROGRESS_PART_LABELS: Record<TProgressSectionType, string> = {
  true_false: "Phần I · Đúng / sai",
  group_mcq: "Phần II · Trắc nghiệm nhóm",
  matching: "Phần III · Ghép đôi",
  short_answer: "Phần IV · Trả lời ngắn",
};

export const PROGRESS_PART_ORDER: TProgressSectionType[] = [
  "true_false",
  "group_mcq",
  "matching",
  "short_answer",
];

export const PROGRESS_COPY = {
  heroTitle: "Tiến trình luyện đề",
  heroDescription: "Theo dõi những ngày bạn luyện đề và điểm số qua các đề gần nhất.",
  trendLimitNote: "Tối đa 10 đề gần nhất, mỗi đề một điểm theo quy định tính điểm của đề.",
  hiddenScoreNote: "Đề chưa công bố điểm chỉ hiện là đã làm.",
  singleExamHint: "Làm thêm đề để thấy xu hướng.",
  emptyTitle: "Bạn chưa nộp đề nào",
  emptyDescription: "Nộp bài đầu tiên để lịch luyện đề và biểu đồ tiến bộ bắt đầu hiện ở đây.",
  emptyCta: "Làm đề đầu tiên",
};
