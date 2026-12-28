import { type TQuizSection } from "../types";

function readAnswerKeys(sections: TQuizSection[]): Map<string, string> {
  const subItems = sections.flatMap((section) =>
    section.questions.flatMap((question) => question.subItems),
  );

  return new Map(
    subItems.map((item) => [
      item.id ?? "",
      JSON.stringify([item.correctAnswer ?? "", item.acceptableAnswers ?? []]),
    ]),
  );
}

/** Có ý nào đổi đáp án đúng hoặc đáp án chấp nhận so với bản đang lưu không. */
export function hasAnswerKeyChanged(saved: TQuizSection[], next: TQuizSection[]): boolean {
  const savedKeys = readAnswerKeys(saved);

  return [...readAnswerKeys(next)].some(([id, key]) => savedKeys.get(id) !== key);
}
