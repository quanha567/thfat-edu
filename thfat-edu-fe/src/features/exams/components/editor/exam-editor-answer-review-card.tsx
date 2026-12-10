"use client";

import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ListChecks } from "lucide-react";

export type TExamEditorAnswerReviewCardProps = {
  checked: boolean;
  canEdit: boolean;
  onChange: (checked: boolean) => void;
};

export function ExamEditorAnswerReviewCard({
  checked,
  canEdit,
  onChange,
}: TExamEditorAnswerReviewCardProps) {
  return (
    <div className="border-border/70 bg-card flex items-center justify-between gap-4 rounded-xl border p-4 shadow-xs">
      <div className="flex min-w-0 items-start gap-3">
        <div className="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-md">
          <ListChecks className="size-4" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="allow-answer-review" className="text-sm font-semibold">
            Cho học sinh xem đáp án sau khi nộp bài
          </Label>
          <p className="text-muted-foreground text-xs leading-relaxed">
            Bật để học sinh xem đáp án đúng, bài làm và lời giải của mọi lượt đã nộp. Có hiệu lực
            ngay và cho cả bài đã thi trước đó.
          </p>
          {!canEdit && (
            <p className="text-warning-700 text-xs font-medium">
              Liên hệ admin để mở xem đáp án cho đề này.
            </p>
          )}
        </div>
      </div>

      <Switch
        id="allow-answer-review"
        checked={checked}
        disabled={!canEdit}
        onCheckedChange={onChange}
      />
    </div>
  );
}
