import { type TPartTrendData } from "@/components/progress";

export type TPaletteState = "done" | "active" | "todo";

type TPaletteCell = { state: TPaletteState; isFlagged?: boolean };

export const EXAM_PREVIEW_DATA = {
  title: "Phòng thi giống thi thật",
  badge: "Giao diện minh họa",
  highlights: [
    "Đồng hồ đếm ngược tính ở máy chủ, không kéo dài được giờ",
    "Bảng câu hỏi hiện câu đã làm, chưa làm, câu đánh dấu để xem lại",
    "Công thức và phương trình hóa học hiển thị đúng chỉ số",
  ],
  mock: {
    examTitle: "Đề thi thử V-SAT Hóa học",
    time: "89:42",
    sectionTitle: "Phần II. Trắc nghiệm nhóm",
    options: [
      { id: "A", text: "3", selected: false },
      { id: "B", text: "4", selected: false },
      { id: "C", text: "5", selected: true },
      { id: "D", text: "6", selected: false },
    ],
    palette: [
      { state: "done" },
      { state: "done" },
      { state: "active" },
      { state: "todo" },
      { state: "done", isFlagged: true },
      { state: "todo" },
    ] satisfies TPaletteCell[],
  },
};

const PREVIEW_ACTIVITY_WEEKS = 16;
/** Số lượt nộp mẫu ứng với từng mức màu 0–4 của lịch. */
const PREVIEW_LEVEL_COUNTS = [0, 1, 2, 3, 5];

/** Sinh dữ liệu mẫu cố định (không ngẫu nhiên giữa các lần render): ngày luyện đề dày dần về cuối. */
function buildActivity(): number[][] {
  let seed = 7;

  return Array.from({ length: PREVIEW_ACTIVITY_WEEKS }, (_week, week) =>
    Array.from({ length: 7 }, (_day, day) => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      const roll = (seed % 1000) / 1000;
      const chance = 0.18 + (week / PREVIEW_ACTIVITY_WEEKS) * 0.5 + (day >= 5 ? 0.1 : 0);
      const level = roll > chance ? 0 : 1 + Math.min(3, Math.floor((roll / chance) * 4));

      return PREVIEW_LEVEL_COUNTS[level] ?? 0;
    }),
  );
}

function toPreviewPart({
  key,
  label,
  max,
  scores,
}: {
  key: string;
  label: string;
  max: number;
  scores: number[];
}): TPartTrendData {
  return { key, label, points: scores.map((earned) => ({ earned, max })) };
}

const PREVIEW_ACTIVITY = buildActivity();

export const ANALYTICS_PREVIEW_DATA = {
  title: "Theo dõi quá trình luyện đề",
  badge: "Giao diện minh họa",
  /**
   * Mỗi phần tử là một tuần, mỗi tuần 7 ngày (thứ 2 đến chủ nhật); giá trị là số lượt nộp trong
   * ngày.
   */
  activity: PREVIEW_ACTIVITY,
  activeDays: PREVIEW_ACTIVITY.flat().filter((count) => count > 0).length,
  /** Số đề mẫu hiển thị trên biểu đồ tiến bộ. */
  examCount: 6,
  /** Điểm mẫu từng phần qua 6 đề liên tiếp, theo đề V-SAT thật (tổng 150 điểm: 54 + 36 + 30 + 30). */
  parts: [
    toPreviewPart({
      key: "true_false",
      label: "Phần I · Đúng / sai",
      max: 54,
      scores: [28, 31, 35, 38, 41, 44],
    }),
    toPreviewPart({
      key: "group_mcq",
      label: "Phần II · Trắc nghiệm nhóm",
      max: 36,
      scores: [18, 20, 24, 26, 28, 30],
    }),
    toPreviewPart({
      key: "matching",
      label: "Phần III · Ghép đôi",
      max: 30,
      scores: [10.5, 12, 15, 16.5, 19.5, 21],
    }),
    toPreviewPart({
      key: "short_answer",
      label: "Phần IV · Trả lời ngắn",
      max: 30,
      scores: [6, 9, 12, 12, 15, 18],
    }),
  ],
};

export const JOURNEY_DATA = {
  title: "Ba bước từ nhận tài khoản đến xem điểm",
};
