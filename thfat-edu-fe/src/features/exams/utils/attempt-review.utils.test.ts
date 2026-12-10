import { describe, expect, it } from "vitest";

import { type TAttemptReviewQuestion, type TAttemptReviewSubItem } from "../types";
import {
  buildReviewView,
  countMistakes,
  countStatuses,
  formatAnswerText,
  getQuestionStatus,
  getSubItemStatus,
} from "./attempt-review.utils";

function subItem(overrides: Partial<TAttemptReviewSubItem>): TAttemptReviewSubItem {
  return {
    subItemId: crypto.randomUUID(),
    label: "a",
    content: "",
    options: null,
    selectedAnswer: "true",
    correctAnswer: "true",
    acceptableAnswers: null,
    explanation: null,
    isCorrect: true,
    pointsEarned: "1.00",
    points: "1.00",
    isFlagged: false,
    ...overrides,
  };
}

function question(subItems: TAttemptReviewSubItem[]): TAttemptReviewQuestion {
  return {
    questionId: crypto.randomUUID(),
    contextContent: "",
    imageUrl: null,
    points: { earned: "0.00", max: "6.00" },
    subItems,
  };
}

describe("attempt-review.utils", () => {
  it("phân loại từng ý: đúng, sai, bỏ trống", () => {
    expect(getSubItemStatus(subItem({}))).toBe("correct");
    expect(getSubItemStatus(subItem({ isCorrect: false, selectedAnswer: "false" }))).toBe("wrong");
    expect(getSubItemStatus(subItem({ selectedAnswer: null, isCorrect: null }))).toBe("unanswered");
    expect(getSubItemStatus(subItem({ selectedAnswer: "  ", isCorrect: false }))).toBe(
      "unanswered",
    );
  });

  it("câu nhiều ý: đúng khi mọi ý đúng, đúng một số ý là đúng một phần", () => {
    const wrong = subItem({ isCorrect: false });
    const blank = subItem({ selectedAnswer: null, isCorrect: null });

    expect(getQuestionStatus(question([subItem({}), subItem({})]))).toBe("correct");
    expect(getQuestionStatus(question([subItem({}), wrong]))).toBe("partial");
    expect(getQuestionStatus(question([wrong, wrong]))).toBe("wrong");
    expect(getQuestionStatus(question([subItem({}), blank]))).toBe("partial");
    expect(getQuestionStatus(question([wrong, blank]))).toBe("wrong");
    expect(getQuestionStatus(question([blank, blank]))).toBe("unanswered");
  });

  it("định dạng đáp án đúng/sai và chưa trả lời", () => {
    expect(formatAnswerText("true")).toBe("Đúng");
    expect(formatAnswerText("False")).toBe("Sai");
    expect(formatAnswerText("12")).toBe("12");
    expect(formatAnswerText(null)).toBe("Chưa trả lời");
  });

  it("đánh số liên tục theo số ý và lọc câu sai", () => {
    const ok = question([subItem({})]);
    const bad = question([subItem({}), subItem({ isCorrect: false })]);
    const sections = [
      { sectionId: "s1", sectionType: "group_mcq" as const, title: "I", questions: [ok] },
      { sectionId: "s2", sectionType: "true_false" as const, title: "II", questions: [bad] },
    ];

    const all = buildReviewView({ sections, onlyMistakes: false });

    expect(all.map((view) => view.questions.map((item) => item.number))).toEqual([[1], [2]]);

    const mistakes = buildReviewView({ sections, onlyMistakes: true });

    expect(mistakes).toHaveLength(1);
    expect(mistakes[0]?.questions[0]?.number).toBe(2);
    expect(countMistakes(sections)).toBe(1);
  });

  it("chỉ chùm MCQ chiếm nhiều số; Đúng/Sai và dạng khác mỗi câu một số", () => {
    const four = () => question([subItem({}), subItem({}), subItem({}), subItem({})]);
    const sections = [
      { sectionId: "s1", sectionType: "group_mcq" as const, title: "I", questions: [four()] },
      {
        sectionId: "s2",
        sectionType: "true_false" as const,
        title: "II",
        questions: [four(), four()],
      },
      { sectionId: "s3", sectionType: "matching" as const, title: "III", questions: [four()] },
    ];
    const views = buildReviewView({ sections, onlyMistakes: false });

    expect(views.map((view) => view.questions.map((item) => item.number))).toEqual([
      [1],
      [5, 6],
      [7],
    ]);
  });

  it("chùm MCQ: mỗi ý là một câu riêng, không có trạng thái đúng một phần cho cả chùm", () => {
    const group = question([subItem({}), subItem({ isCorrect: false }), subItem({})]);
    const sections = [
      { sectionId: "s1", sectionType: "group_mcq" as const, title: "I", questions: [group] },
    ];
    const [view] = buildReviewView({ sections, onlyMistakes: false });
    const units = view?.questions[0]?.units ?? [];

    expect(units.map((unit) => [unit.number, unit.status])).toEqual([
      [1, "correct"],
      [2, "wrong"],
      [3, "correct"],
    ]);
    expect(view?.questions[0]?.status).not.toBe("partial");
    expect(countStatuses(sections)).toMatchObject({ total: 3, correct: 2, wrong: 1, partial: 0 });
    expect(countMistakes(sections)).toBe(1);
  });
});
