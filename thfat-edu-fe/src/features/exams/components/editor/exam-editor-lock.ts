"use client";

import { createContext, useContext } from "react";

export type TExamEditorLock = {
  /** Đề đã có bài làm: không thêm, xoá hoặc nhân bản câu hỏi và ý. */
  isStructureLocked: boolean;
  /** Đề đã có bài làm và người sửa không phải admin: không đổi được đáp án. */
  isKeyLocked: boolean;
};

export const ExamEditorLockContext = createContext<TExamEditorLock>({
  isStructureLocked: false,
  isKeyLocked: false,
});

export function useExamEditorLock(): TExamEditorLock {
  return useContext(ExamEditorLockContext);
}
