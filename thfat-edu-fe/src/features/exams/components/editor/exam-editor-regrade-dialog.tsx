"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export type TExamEditorRegradeDialogProps = {
  open: boolean;
  submittedAttemptCount: number;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ExamEditorRegradeDialog({
  open,
  submittedAttemptCount,
  onConfirm,
  onCancel,
}: TExamEditorRegradeDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={(next) => !next && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Sẽ chấm lại {submittedAttemptCount} bài đã nộp</AlertDialogTitle>
          <AlertDialogDescription>
            Bạn đã đổi đáp án. Điểm của học sinh có thể tăng hoặc giảm, bảng vinh danh và phiếu điểm
            đổi theo.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Hủy</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Lưu và chấm lại</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
