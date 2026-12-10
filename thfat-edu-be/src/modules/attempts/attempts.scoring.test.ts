import { describe, expect, it } from "bun:test";

import { scoreQuestion, scoreTrueFalse } from "./attempts.scoring";

const answers = (correct: number, total: number): boolean[] =>
  Array.from({ length: total }, (_, index) => index < correct);

describe("scoreTrueFalse", () => {
  it("đúng 1/4 = 1đ, 2/4 = 2đ, 3/4 = 3đ, 4/4 = 6đ", () => {
    expect([0, 1, 2, 3, 4].map(scoreTrueFalse)).toEqual([0, 1, 2, 3, 6]);
  });
});

describe("scoreQuestion", () => {
  it("Đúng/Sai: điểm theo số ý đúng, tối đa 6đ, không chia điểm từng ý", () => {
    const score = scoreQuestion({ sectionType: "true_false", results: answers(3, 4) });

    expect(score).toEqual({ earned: 3, max: 6, subItemMax: [null, null, null, null] });
    expect(scoreQuestion({ sectionType: "true_false", results: answers(4, 4) }).earned).toBe(6);
  });

  it("Ghép hợp: mỗi tiểu mục đúng 1.5đ", () => {
    const score = scoreQuestion({ sectionType: "matching", results: answers(3, 4) });

    expect(score.earned).toBe(4.5);
    expect(score.max).toBe(6);
    expect(score.subItemMax).toEqual([1.5, 1.5, 1.5, 1.5]);
  });

  it("MCQ và Trả lời ngắn: mỗi câu đúng 6đ", () => {
    expect(scoreQuestion({ sectionType: "group_mcq", results: answers(2, 3) })).toEqual({
      earned: 12,
      max: 18,
      subItemMax: [6, 6, 6],
    });
    expect(scoreQuestion({ sectionType: "short_answer", results: [true] }).earned).toBe(6);
    expect(scoreQuestion({ sectionType: "short_answer", results: [false] }).earned).toBe(0);
  });
});
