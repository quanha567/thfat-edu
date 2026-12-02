import type { Database } from "../../db";
import { chunkForD1, type TBatchItem } from "../../db/batch";
import {
  quizQuestions,
  quizSections,
  quizSubItems,
  type TNewQuizQuestion,
  type TNewQuizSection,
  type TNewQuizSubItem,
} from "../../db/schema/quizzes";
import type { TQuizSectionInput } from "./quizzes.model";

type TStructureRows = {
  sections: TNewQuizSection[];
  questions: TNewQuizQuestion[];
  subItems: TNewQuizSubItem[];
};

// Số tham số mỗi dòng khi INSERT: cột khai báo + id và createdAt do ứng dụng sinh (D1 giới hạn 100).
const SECTION_PARAMETERS = 7;
const QUESTION_PARAMETERS = 7;
const SUB_ITEM_PARAMETERS = 12;

type TBuildRowsOptions = {
  quizId: string;
  sections: TQuizSectionInput[];
};

/** Dựng sẵn mọi dòng (kèm uuid sinh ở ứng dụng) để ghi cả cấu trúc đề trong một batch. */
export function buildStructureRows({ quizId, sections }: TBuildRowsOptions): TStructureRows {
  const rows: TStructureRows = { sections: [], questions: [], subItems: [] };

  for (const section of sections) {
    const sectionId = crypto.randomUUID();

    rows.sections.push({
      id: sectionId,
      quizId,
      sectionType: section.sectionType,
      title: section.title,
      orderIndex: section.orderIndex,
    });

    for (const question of section.questions) {
      const questionId = crypto.randomUUID();

      rows.questions.push({
        id: questionId,
        sectionId,
        orderIndex: question.orderIndex,
        contextContent: question.contextContent,
        imageUrl: question.imageUrl,
      });

      for (const item of question.subItems ?? []) {
        rows.subItems.push({
          questionId,
          orderIndex: item.orderIndex,
          label: item.label,
          content: item.content,
          options: item.options,
          correctAnswer: item.correctAnswer,
          acceptableAnswers: item.acceptableAnswers,
          points: item.points,
          explanation: item.explanation,
        });
      }
    }
  }

  return rows;
}

type TBuildInsertsOptions = TBuildRowsOptions & { database: Database };

/**
 * Các câu INSERT (đã chia lô theo giới hạn tham số của D1) theo thứ tự khóa ngoại: section, câu
 * hỏi, ý nhỏ. Chạy chúng chung một batch với câu lệnh tạo hoặc sửa đề.
 */
export function buildStructureInserts({
  database,
  quizId,
  sections,
}: TBuildInsertsOptions): TBatchItem[] {
  const rows = buildStructureRows({ quizId, sections });

  return [
    ...chunkForD1(rows.sections, SECTION_PARAMETERS).map((chunk) =>
      database.insert(quizSections).values(chunk),
    ),
    ...chunkForD1(rows.questions, QUESTION_PARAMETERS).map((chunk) =>
      database.insert(quizQuestions).values(chunk),
    ),
    ...chunkForD1(rows.subItems, SUB_ITEM_PARAMETERS).map((chunk) =>
      database.insert(quizSubItems).values(chunk),
    ),
  ];
}
