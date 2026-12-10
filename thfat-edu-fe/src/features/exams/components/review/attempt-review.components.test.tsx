import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { AttemptReviewError } from "../../hooks/use-attempt-review";
import { type TAttemptReviewQuestion, type TAttemptReviewSubItem } from "../../types";
import { buildReviewView } from "../../utils/attempt-review.utils";
import { AttemptReviewBlocked } from "./attempt-review-blocked";
import { AttemptReviewNav } from "./attempt-review-nav";
import { AttemptReviewSubItem } from "./attempt-review-sub-item";
import { ReviewMatchingOptions } from "./review-matching-options";

const wrongItem: TAttemptReviewSubItem = {
  subItemId: "sub-1",
  label: "1",
  content: "Tính 5 + 7",
  options: null,
  selectedAnswer: "13",
  correctAnswer: "12",
  acceptableAnswers: ["12.0"],
  explanation: "Cộng hai số.",
  isCorrect: false,
  pointsEarned: "0.00",
  points: "1.50",
  isFlagged: true,
};

describe("AttemptReviewBlocked", () => {
  it("hiện lý do server trả về khi bị 403", () => {
    const html = renderToStaticMarkup(
      <AttemptReviewBlocked
        error={
          new AttemptReviewError({
            message: "Đề thi này chưa mở xem đáp án.",
            status: 403,
          })
        }
      />,
    );

    expect(html).toContain("Chưa thể xem đáp án");
    expect(html).toContain("Đề thi này chưa mở xem đáp án.");
    expect(html).toContain("/exams");
  });

  it("phân biệt 404 (chưa có kết quả) với 403", () => {
    const html = renderToStaticMarkup(
      <AttemptReviewBlocked
        error={new AttemptReviewError({ message: "Chưa có kết quả.", status: 404 })}
      />,
    );

    expect(html).toContain("Chưa có kết quả để xem");
  });
});

describe("AttemptReviewSubItem", () => {
  it("hiện đáp án đúng, đáp án đã chọn, lời giải và trạng thái bằng chữ", () => {
    const html = renderToStaticMarkup(
      <AttemptReviewSubItem subItem={wrongItem} sectionType="short_answer" showContent={false} />,
    );

    expect(html).toContain("Bạn trả lời");
    expect(html).toContain("13");
    expect(html).toContain("Đáp án đúng");
    expect(html).toContain("12");
    expect(html).toContain("Cũng chấp nhận: 12.0");
    expect(html).toContain("Lời giải");
    expect(html).toContain("Sai");
    expect(html).toContain("Đã đánh dấu");
  });

  it("không dựng khung lời giải khi đề không có lời giải", () => {
    const html = renderToStaticMarkup(
      <AttemptReviewSubItem
        subItem={{ ...wrongItem, explanation: null }}
        sectionType="short_answer"
        showContent={false}
      />,
    );

    expect(html).not.toContain("Lời giải");
    expect(html).toContain("Đáp án đúng");
  });
});

describe("AttemptReviewNav", () => {
  it("mỗi câu có đường dẫn neo và trạng thái cho trình đọc màn hình", () => {
    const question: TAttemptReviewQuestion = {
      questionId: "q1",
      contextContent: "",
      imageUrl: null,
      points: { earned: "0.00", max: "6.00" },
      subItems: [wrongItem],
    };
    const views = buildReviewView({
      sections: [
        {
          sectionId: "s1",
          sectionType: "short_answer",
          title: "Phần IV",
          questions: [question],
        },
      ],
      onlyMistakes: false,
    });
    const html = renderToStaticMarkup(<AttemptReviewNav views={views} />);

    expect(html).toContain('href="#review-question-q1"');
    expect(html).toContain("(sai)");
    expect(html).toContain("Phần IV");
  });
});

describe("câu ghép hợp", () => {
  const matchingItem: TAttemptReviewSubItem = {
    ...wrongItem,
    options: ["A. Kết tủa Mg", "B. Kết tủa Al(OH)3"],
    selectedAnswer: "A",
    correctAnswer: "B",
  };

  it("chip đáp án hiện cả chữ cái và nội dung phương án", () => {
    const html = renderToStaticMarkup(
      <AttemptReviewSubItem subItem={matchingItem} sectionType="matching" showContent />,
    );

    expect(html).toContain("Kết tủa Mg");
    expect(html).toContain("Al(OH)3");
  });

  it("hiện bảng các phương án ghép của câu", () => {
    const html = renderToStaticMarkup(<ReviewMatchingOptions subItems={[matchingItem]} />);

    expect(html).toContain("Các phương án ghép");
    expect(html).toContain("Kết tủa Mg");
  });
});
