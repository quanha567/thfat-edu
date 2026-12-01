"use client";

import { Button } from "@/components/ui/button";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { getDayLabel } from "../constants";
import { useDeleteSession } from "../hooks/use-class-schedule-mutations";
import { type TClassDetail, type TClassSession } from "../types";
import { ClassSessionForm } from "./class-session-form";

export type TClassSessionsPanelProps = {
  detail: TClassDetail;
};

export function ClassSessionsPanel({ detail }: TClassSessionsPanelProps) {
  // `undefined`: đóng form; `null`: thêm buổi mới; có giá trị: sửa buổi đó.
  const [editing, setEditing] = useState<TClassSession | null | undefined>(undefined);
  const deleteMutation = useDeleteSession();

  return (
    <div className="space-y-4">
      {editing === undefined ? (
        <Button
          size="sm"
          variant="outline"
          className="gap-1 text-xs"
          onClick={() => setEditing(null)}
        >
          <Plus className="size-3.5" />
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

      <div className="space-y-1">
        {detail.sessions.length === 0 && (
          <p className="text-muted-foreground text-xs italic">Lớp chưa có thời khóa biểu.</p>
        )}
        {detail.sessions.map((session) => (
          <div key={session.id} className="flex items-center justify-between gap-2 py-1.5">
            <div className="min-w-0 text-xs">
              <div className="text-foreground font-medium">
                {getDayLabel(session.dayOfWeek)} · {session.startTime}–{session.endTime}
              </div>
              {session.location && (
                <div className="text-muted-foreground truncate">{session.location}</div>
              )}
            </div>
            <div className="flex items-center">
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
                aria-label="Xóa buổi học"
                disabled={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate({ classId: detail.id, sessionId: session.id })}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
