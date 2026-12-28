import { describe, expect, it } from "vitest";

import { type TQuizSection, type TQuizSubItem } from "../types";
import { hasAnswerKeyChanged } from "./answer-key";

function build(patch: Partial<TQuizSubItem>): TQuizSection[] {
  const subItem = {
    id: "s1",
    orderIndex: 0,
    label: "1",
    content: "Nội dung",
    correctAnswer: "A",
    points: "6.00",
    ...patch,
  };

  return [
    {
      sectionType: "short_answer",
      title: "Phần",
      orderIndex: 0,
      questions: [{ orderIndex: 0, contextContent: "", subItems: [subItem] }],
    },
  ];
}

describe("hasAnswerKeyChanged", () => {
  it("bỏ qua sửa chữ và acceptableAnswers rỗng", () => {
    const next = build({ content: "Đã sửa", acceptableAnswers: [] });

    expect(hasAnswerKeyChanged(build({}), next)).toBe(false);
  });

  it("nhận ra đổi đáp án đúng hoặc đáp án chấp nhận", () => {
    expect(hasAnswerKeyChanged(build({}), build({ correctAnswer: "B" }))).toBe(true);
    expect(hasAnswerKeyChanged(build({}), build({ acceptableAnswers: ["a"] }))).toBe(true);
  });
});
