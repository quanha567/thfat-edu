"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { type Control, Controller } from "react-hook-form";

import { type TExamSettingsFormValues } from "../schemas/exam-settings.schema";

type TResultRulesCardProps = {
  control: Control<TExamSettingsFormValues>;
};

export function ResultRulesCard({ control }: TResultRulesCardProps) {
  return (
    <Card className="border-border/80 shadow-xs">
      <CardHeader className="border-border/40 border-b pb-4">
        <CardTitle className="text-base font-semibold">Quy định công bố kết quả</CardTitle>
        <CardDescription>Thời điểm học sinh được biết điểm số sau khi nộp bài</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 pt-6">
        <div className="border-border/70 flex items-center justify-between rounded-lg border p-4">
          <div className="space-y-1 pr-4">
            <Label htmlFor="showScoreImmediately" className="cursor-pointer text-sm font-semibold">
              Xem điểm số ngay sau khi nộp bài
            </Label>
            <p className="text-muted-foreground text-xs leading-relaxed">
              Bật để học sinh biết ngay điểm và số câu đúng/sai. Nếu tắt, điểm sẽ tạm ẩn.
            </p>
          </div>
          <Controller
            control={control}
            name="showScoreImmediately"
            render={({ field }) => (
              <Switch
                id="showScoreImmediately"
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            )}
          />
        </div>

        <p className="text-muted-foreground text-xs">
          Đề thi có quy chế riêng sẽ ưu tiên cấu hình của đề đó. Việc xem lại đáp án được admin bật
          riêng cho từng đề.
        </p>
      </CardContent>
    </Card>
  );
}
