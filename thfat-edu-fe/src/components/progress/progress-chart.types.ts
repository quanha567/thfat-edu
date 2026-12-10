/** Một điểm trên biểu đồ từng phần; `null` khi đề đó không có phần này (để trống, không vẽ 0). */
export type TPartTrendPoint = { earned: number; max: number } | null;

export type TPartTrendData = {
  key: string;
  label: string;
  /** Cũ → mới, mỗi phần tử ứng với một đề. */
  points: TPartTrendPoint[];
};
