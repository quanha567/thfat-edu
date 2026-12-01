"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { useUsers } from "@/features/users/hooks/use-users";
import { Plus, UserMinus } from "lucide-react";
import { useState } from "react";

import { CLASS_TEACHER_ROLE_LABELS } from "../constants";
import { useAssignTeacher, useRemoveTeacher } from "../hooks/use-class-schedule-mutations";
import { type TClassDetail, type TClassTeacherRole } from "../types";

export type TClassTeachersPanelProps = {
  detail: TClassDetail;
};

export function ClassTeachersPanel({ detail }: TClassTeachersPanelProps) {
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<TClassTeacherRole>("lead");
  const assignMutation = useAssignTeacher();
  const removeMutation = useRemoveTeacher();

  const keyword = search.trim();
  const { data: candidates } = useUsers({ role: "teacher", search: keyword, limit: 5 });
  const assignedIds = new Set(detail.teachers.map((teacher) => teacher.teacherId));
  const suggestions = keyword
    ? (candidates?.items ?? []).filter((user) => !assignedIds.has(user.id))
    : [];

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex gap-2">
          <Input
            placeholder="Tìm giáo viên theo tên hoặc email"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <NativeSelect
            aria-label="Vai trò"
            value={role}
            onChange={(e) => setRole(e.target.value as TClassTeacherRole)}
          >
            <NativeSelectOption value="lead">{CLASS_TEACHER_ROLE_LABELS.lead}</NativeSelectOption>
            <NativeSelectOption value="assistant">
              {CLASS_TEACHER_ROLE_LABELS.assistant}
            </NativeSelectOption>
          </NativeSelect>
        </div>
        {suggestions.map((user) => (
          <div key={user.id} className="flex items-center justify-between gap-2 text-xs">
            <div className="min-w-0">
              <div className="text-foreground truncate font-medium">{user.fullName}</div>
              <div className="text-muted-foreground truncate">{user.email}</div>
            </div>
            <Button
              size="sm"
              variant="outline"
              className="gap-1 text-xs"
              disabled={assignMutation.isPending}
              onClick={() => {
                assignMutation.mutate({ classId: detail.id, teacherId: user.id, role });
                setSearch("");
              }}
            >
              <Plus className="size-3.5" />
              Gán
            </Button>
          </div>
        ))}
      </div>

      <div className="space-y-1">
        {detail.teachers.length === 0 && (
          <p className="text-muted-foreground text-xs italic">Lớp chưa có giáo viên nào.</p>
        )}
        {detail.teachers.map((teacher) => (
          <div key={teacher.teacherId} className="flex items-center justify-between gap-2 py-1.5">
            <div className="min-w-0 text-xs">
              <div className="text-foreground truncate font-medium">{teacher.fullName}</div>
              <div className="text-muted-foreground truncate">{teacher.email}</div>
            </div>
            <div className="flex items-center gap-1">
              <Badge variant="secondary" className="text-xs font-normal">
                {CLASS_TEACHER_ROLE_LABELS[teacher.role]}
              </Badge>
              <Button
                size="icon"
                variant="ghost"
                aria-label={`Gỡ ${teacher.fullName} khỏi lớp`}
                disabled={removeMutation.isPending}
                onClick={() =>
                  removeMutation.mutate({ classId: detail.id, teacherId: teacher.teacherId })
                }
              >
                <UserMinus className="size-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
