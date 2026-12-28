import { Lock } from "lucide-react";

import { type TExamEditorLock } from "./exam-editor-lock";

export function ExamEditorLockNotice({ isStructureLocked, isKeyLocked }: TExamEditorLock) {
  if (!isStructureLocked) return null;

  return (
    <div
      role="note"
      className="border-warning-500/30 bg-warning-500/10 text-foreground flex items-start gap-2.5 rounded-lg border p-3.5 text-sm"
    >
      <Lock className="text-warning-700 mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <p>
        Đề đã có học sinh làm bài nên không thể thêm hoặc xoá câu hỏi và ý.{" "}
        {isKeyLocked
          ? "Chỉ quản trị viên mới đổi được đáp án."
          : "Nếu đổi đáp án, các bài đã nộp sẽ được chấm lại."}
      </p>
    </div>
  );
}
