/**
 * Quy tắc chấm điểm duy nhất của hệ thống (nguồn sự thật cho chấm bài và xem lại bài). Điểm cố định
 * theo dạng câu, KHÔNG lấy từ trường `points` lưu ở từng tiểu mục:
 *
 * - Đúng/Sai (4 tiểu mục): đúng 1/4 = 1đ, 2/4 = 2đ, 3/4 = 3đ, 4/4 = 6đ.
 * - Ghép hợp: mỗi tiểu mục đúng 1.5đ.
 * - MCQ 4 lựa chọn và Trả lời ngắn: mỗi câu đúng 6đ. Frontend chỉ hiển thị kết quả, không tự tính
 *   điểm.
 */

export const TRUE_FALSE_SCALE: readonly number[] = [0, 1, 2, 3, 6];
export const TRUE_FALSE_MAX_POINTS = 6;
export const MATCHING_POINTS_PER_SUB_ITEM = 1.5;
export const SINGLE_ANSWER_POINTS = 6;

export type TQuestionScore = {
  /** Tổng điểm đạt được của cả câu. */
  earned: number;
  /** Điểm tối đa của cả câu. */
  max: number;
  /**
   * Điểm của từng tiểu mục, theo thứ tự đầu vào. `null` ở dạng Đúng/Sai vì điểm tính theo số ý đúng
   * của cả câu, không chia riêng từng ý.
   */
  subItemMax: Array<number | null>;
};

function roundPoints(value: number): number {
  return Number(value.toFixed(2));
}

export function scoreTrueFalse(correctCount: number): number {
  const index = Math.min(Math.max(correctCount, 0), TRUE_FALSE_SCALE.length - 1);

  return TRUE_FALSE_SCALE[index] ?? 0;
}

/** Điểm một câu từ danh sách kết quả đúng/sai theo từng tiểu mục. */
export function scoreQuestion({
  sectionType,
  results,
}: {
  sectionType: string;
  results: boolean[];
}): TQuestionScore {
  const correctCount = results.filter(Boolean).length;

  if (sectionType === "true_false") {
    return {
      earned: scoreTrueFalse(correctCount),
      max: TRUE_FALSE_MAX_POINTS,
      subItemMax: results.map(() => null),
    };
  }

  const perSubItem =
    sectionType === "matching" ? MATCHING_POINTS_PER_SUB_ITEM : SINGLE_ANSWER_POINTS;

  return {
    earned: roundPoints(correctCount * perSubItem),
    max: roundPoints(results.length * perSubItem),
    subItemMax: results.map(() => perSubItem),
  };
}
