import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { type TStudentExamListItem } from "../types";
import { StudentExamCard } from "./student-exam-card";

const submittedExam: TStudentExamListItem = {
  id: "quiz-1",
  code: "VSAT-0001",
  title: "Đề thử",
  description: null,
  durationMinutes: 50,
  totalPoints: "150.00",
  totalQuestions: 10,
  totalSubItems: 20,
  attemptStatus: "submitted",
  attemptId: "att-1",
  score: "90.00",
  submittedAt: "2026-11-15T14:28:04.000Z",
  maxAttempts: 1,
  attemptCount: 1,
  canTakeExam: false,
  cooldownRemainingSeconds: 0,
  remainingSeconds: null,
  displayScore: "90.00",
  allowAnswerReview: true,
};

describe("StudentExamCard - nút xem đáp án", () => {
  it("hiện nút trỏ tới lượt đã nộp khi đề bật xem đáp án", () => {
    const html = renderToStaticMarkup(<StudentExamCard exam={submittedExam} />);

    expect(html).toContain("Xem đáp án");
    expect(html).toContain("/exams/quiz-1/review/att-1");
  });

  it("ẩn hẳn nút khi đề chưa bật xem đáp án", () => {
    const html = renderToStaticMarkup(
      <StudentExamCard exam={{ ...submittedExam, allowAnswerReview: false }} />,
    );

    expect(html).not.toContain("Xem đáp án");
    expect(html).not.toContain("/review/");
  });

  it("không hiện nút khi đang làm dở", () => {
    const html = renderToStaticMarkup(
      <StudentExamCard
        exam={{ ...submittedExam, attemptStatus: "in_progress", remainingSeconds: 600 }}
      />,
    );

    expect(html).not.toContain("Xem đáp án");
  });
});
