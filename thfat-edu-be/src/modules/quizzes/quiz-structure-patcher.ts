import { eq } from "drizzle-orm";

import type { Database } from "../../db";
import type { TBatchItem } from "../../db/batch";
import { quizQuestions, quizSections, quizSubItems } from "../../db/schema/quizzes";
import { ConflictError } from "../../middlewares/error-handler";
import type { TQuizStructureQuestion, TQuizStructureSection } from "./quiz-structure";
import type { TQuizSectionInput } from "./quizzes.model";

const SHAPE_CHANGED_MESSAGE =
  "Đề thi đã có học sinh làm bài nên không thể thêm, xoá câu hỏi hoặc ý, cũng không thể đổi dạng câu.";

type TQuestionInput = TQuizSectionInput["questions"][number];
type TSubItemInput = TQuestionInput["subItems"][number];

export type TRekeyedQuestion = {
  sectionType: string;
  subItems: TQuizStructureQuestion["subItems"];
};

export type TStructurePatch = {
  statements: TBatchItem[];
  /** Các câu có đáp án thay đổi (đã mang đáp án mới), cần chấm lại. */
  rekeyedQuestions: TRekeyedQuestion[];
};

/** Ghép từng dòng đang lưu với dòng gửi lên cùng `id`; lệch số lượng hoặc id nghĩa là đổi cấu trúc. */
function pairById<TStored extends { id: string }, TInput extends { id?: string }>(
  stored: TStored[],
  incoming: TInput[],
): Array<[TStored, TInput]> {
  const inputsById = new Map(incoming.map((item) => [item.id, item]));

  if (stored.length !== incoming.length || inputsById.size !== incoming.length) {
    throw new ConflictError(SHAPE_CHANGED_MESSAGE);
  }

  return stored.map((row) => {
    const input = inputsById.get(row.id);

    if (!input) {
      throw new ConflictError(SHAPE_CHANGED_MESSAGE);
    }

    return [row, input];
  });
}

function differs<TRow extends object>(row: TRow, next: Partial<TRow>): boolean {
  return Object.entries(next).some(
    ([key, value]) => JSON.stringify(row[key as keyof TRow]) !== JSON.stringify(value),
  );
}

function toSubItemValues(input: TSubItemInput) {
  return {
    orderIndex: input.orderIndex,
    label: input.label,
    content: input.content,
    options: input.options ?? null,
    correctAnswer: input.correctAnswer ?? null,
    acceptableAnswers: input.acceptableAnswers ?? null,
    points: Number(input.points).toFixed(2),
    explanation: input.explanation ?? null,
  };
}

function hasNewKey(
  row: TQuizStructureQuestion["subItems"][number],
  next: ReturnType<typeof toSubItemValues>,
): boolean {
  return (
    (row.correctAnswer ?? "") !== (next.correctAnswer ?? "") ||
    JSON.stringify(row.acceptableAnswers ?? []) !== JSON.stringify(next.acceptableAnswers ?? [])
  );
}

function patchQuestion({
  database,
  sectionType,
  question,
  input,
  patch,
}: {
  database: Database;
  sectionType: string;
  question: TQuizStructureQuestion;
  input: TQuestionInput;
  patch: TStructurePatch;
}): void {
  const values = {
    orderIndex: input.orderIndex,
    contextContent: input.contextContent,
    imageUrl: input.imageUrl ?? null,
  };

  if (differs(question, values)) {
    patch.statements.push(
      database.update(quizQuestions).set(values).where(eq(quizQuestions.id, question.id)),
    );
  }

  let isRekeyed = false;
  const subItems = pairById(question.subItems, input.subItems).map(([row, itemInput]) => {
    const next = toSubItemValues(itemInput);
    isRekeyed ||= hasNewKey(row, next);

    if (differs(row, next)) {
      patch.statements.push(
        database.update(quizSubItems).set(next).where(eq(quizSubItems.id, row.id)),
      );
    }

    return { ...row, ...next };
  });

  if (isRekeyed) {
    patch.rekeyedQuestions.push({ sectionType, subItems });
  }
}

/**
 * Cập nhật tại chỗ cấu trúc đề đã có bài làm: giữ nguyên mọi id để câu trả lời của học sinh không
 * bị xoá theo, và từ chối mọi thay đổi về số lượng hoặc dạng câu.
 */
export function buildStructurePatch({
  database,
  stored,
  sections,
}: {
  database: Database;
  stored: TQuizStructureSection[];
  sections: TQuizSectionInput[];
}): TStructurePatch {
  const patch: TStructurePatch = { statements: [], rekeyedQuestions: [] };

  for (const [section, input] of pairById(stored, sections)) {
    if (section.sectionType !== input.sectionType) {
      throw new ConflictError(SHAPE_CHANGED_MESSAGE);
    }

    const values = { title: input.title, orderIndex: input.orderIndex };

    if (differs(section, values)) {
      patch.statements.push(
        database.update(quizSections).set(values).where(eq(quizSections.id, section.id)),
      );
    }

    for (const [question, questionInput] of pairById(section.questions, input.questions)) {
      patchQuestion({
        database,
        sectionType: section.sectionType,
        question,
        input: questionInput,
        patch,
      });
    }
  }

  return patch;
}
