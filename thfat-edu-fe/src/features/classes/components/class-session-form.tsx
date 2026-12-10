"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { DAY_OF_WEEK_OPTIONS } from "../constants";
import { useSaveSession } from "../hooks/use-class-schedule-mutations";
import { type TClassSession } from "../types";

export type TClassSessionFormProps = {
  classId: string;
  /** Có giá trị thì sửa buổi đó, không thì thêm buổi mới. */
  editing: TClassSession | null;
  onDone: () => void;
};

export function ClassSessionForm({ classId, editing, onDone }: TClassSessionFormProps) {
  const [dayOfWeek, setDayOfWeek] = useState(String(editing?.dayOfWeek ?? 1));
  const [startTime, setStartTime] = useState(editing?.startTime ?? "18:00");
  const [endTime, setEndTime] = useState(editing?.endTime ?? "19:30");
  const [location, setLocation] = useState(editing?.location ?? "");
  const saveMutation = useSaveSession();

  const isRangeValid = startTime !== "" && endTime !== "" && endTime > startTime;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (!isRangeValid) return;

    await saveMutation.mutateAsync({
      classId,
      sessionId: editing?.id,
      data: {
        dayOfWeek: Number(dayOfWeek),
        startTime,
        endTime,
        location: location.trim() || null,
      },
    });
    onDone();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border p-3">
      <div className="grid grid-cols-3 gap-2">
        <div className="space-y-1">
          <Label htmlFor="session-day" className="text-xs">
            Thứ
          </Label>
          <Select value={dayOfWeek} onValueChange={setDayOfWeek}>
            <SelectTrigger id="session-day" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DAY_OF_WEEK_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={String(option.value)}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="session-start" className="text-xs">
            Bắt đầu
          </Label>
          <Input
            id="session-start"
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="session-end" className="text-xs">
            Kết thúc
          </Label>
          <Input
            id="session-end"
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
          />
        </div>
      </div>
      {!isRangeValid && (
        <p className="text-destructive text-xs">Giờ kết thúc phải sau giờ bắt đầu.</p>
      )}
      <div className="space-y-1">
        <Label htmlFor="session-location" className="text-xs">
          Địa điểm hoặc link học (tùy chọn)
        </Label>
        <Input
          id="session-location"
          maxLength={255}
          placeholder="VD: Phòng 203 hoặc https://meet..."
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onDone}>
          Hủy
        </Button>
        <Button
          type="submit"
          size="sm"
          disabled={!isRangeValid || saveMutation.isPending}
          className="gap-1.5"
        >
          {saveMutation.isPending && <Loader2 className="size-3.5 animate-spin" />}
          {editing ? "Lưu" : "Thêm buổi"}
        </Button>
      </div>
    </form>
  );
}
