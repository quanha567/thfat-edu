"use client";

import { Button } from "@/components/ui/button";
import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { DAY_OF_WEEK_OPTIONS, getDayLabel } from "../constants";
import { useDeleteSession } from "../hooks/use-class-schedule-mutations";
import { type TClassDetail, type TClassSession } from "../types";
import { ClassPanelEmpty } from "./class-person-row";
import { ClassSessionForm } from "./class-session-form";

export type TClassSessionsPanelProps = {
  detail: TClassDetail;
};

function getDayShort(dayOfWeek: number): string {
  return DAY_OF_WEEK_OPTIONS.find((option) => option.value === dayOfWeek)?.short ?? "";
}

export function ClassSessionsPanel({ detail }: TClassSessionsPanelProps) {
  // `undefined`: đóng form; `null`: thêm buổi mới; có giá trị: sửa buổi đó.
  const [editing, setEditing] = useState<TClassSession | null | undefined>(undefined);
  const deleteMutation = useDeleteSession();

  const sessions = [...detail.sessions].sort(
    (a, b) => a.dayOfWeek - b.dayOfWeek || a.startTime.localeCompare(b.startTime),
  );

  return (
    <div className="space-y-5">
      <section>
        {editing === undefined ? (
          <Button variant="outline" className="w-full gap-1.5" onClick={() => setEditing(null)}>
            <Plus className="size-4" />
            Thêm buổi học
          </Button>
        ) : (
          <ClassSessionForm
            key={editing?.id ?? "new"}
            classId={detail.id}
            editing={editing}
            onDone={() => setEditing(undefined)}
          />
        )}
      </section>

      <section className="space-y-2">
        <h3 className="text-label text-muted-foreground">Thời khóa biểu ({sessions.length})</h3>
        {sessions.length === 0 && <ClassPanelEmpty message="Lớp chưa có thời khóa biểu." />}
        {sessions.map((session) => (
          <div
            key={session.id}
            className="hover:bg-muted/50 flex items-center gap-3 rounded-lg border px-3 py-2 transition-colors"
          >
            <div
              aria-hidden
              className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-lg text-xs font-semibold"
            >
              {getDayShort(session.dayOfWeek)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-foreground text-sm font-medium">
                {getDayLabel(session.dayOfWeek)} · {session.startTime}–{session.endTime}
              </div>
              {session.location && (
                <div className="text-muted-foreground flex items-center gap-1 truncate text-xs">
                  <MapPin className="size-3 shrink-0" />
                  {session.location}
                </div>
              )}
            </div>
            <div className="flex shrink-0 items-center">
              <Button
                size="icon"
                variant="ghost"
                aria-label="Sửa buổi học"
                onClick={() => setEditing(session)}
              >
                <Pencil className="size-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="text-muted-foreground hover:text-destructive"
                aria-label="Xóa buổi học"
                disabled={deleteMutation.isPending}
                onClick={() =>
                  deleteMutation.mutate({
                    classId: detail.id,
                    sessionId: session.id,
                  })
                }
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
