"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUsers } from "@/features/users/hooks/use-users";
import { Plus, Search, UserMinus } from "lucide-react";
import { useState } from "react";

import { CLASS_TEACHER_ROLE_LABELS } from "../constants";
import { useAssignTeacher, useRemoveTeacher } from "../hooks/use-class-schedule-mutations";
import { type TClassDetail, type TClassTeacherRole } from "../types";
import { ClassPanelEmpty, ClassPersonRow } from "./class-person-row";

export type TClassTeachersPanelProps = {
  detail: TClassDetail;
};

export function ClassTeachersPanel({ detail }: TClassTeachersPanelProps) {
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<TClassTeacherRole>("lead");
  const assignMutation = useAssignTeacher();
  const removeMutation = useRemoveTeacher();

  const keyword = search.trim();
  const { data: candidates, isFetching } = useUsers({
    role: "teacher",
    search: keyword,
    limit: 5,
  });
  const assignedIds = new Set(detail.teachers.map((teacher) => teacher.teacherId));
  const suggestions = keyword
    ? (candidates?.items ?? []).filter((user) => !assignedIds.has(user.id))
    : [];

  return (
    <div className="space-y-5">
      <section className="space-y-2">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              className="pl-9"
              placeholder="Tìm giáo viên theo tên hoặc email để gán"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={role} onValueChange={(value) => setRole(value as TClassTeacherRole)}>
            <SelectTrigger aria-label="Vai trò khi gán" className="w-36 shrink-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="lead">{CLASS_TEACHER_ROLE_LABELS.lead}</SelectItem>
              <SelectItem value="assistant">{CLASS_TEACHER_ROLE_LABELS.assistant}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {keyword && suggestions.length === 0 && !isFetching && (
          <p className="text-muted-foreground px-1 text-xs">Không tìm thấy giáo viên phù hợp.</p>
        )}
        {suggestions.length > 0 && (
          <div className="bg-muted/30 space-y-1.5 rounded-lg border border-dashed p-2">
            {suggestions.map((user) => (
              <ClassPersonRow
                key={user.id}
                className="bg-background"
                name={user.fullName}
                avatarUrl={user.avatarUrl}
                gender={user.gender}
                subtitle={user.email}
                actions={
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1"
                    disabled={assignMutation.isPending}
                    onClick={() => {
                      assignMutation.mutate({
                        classId: detail.id,
                        teacherId: user.id,
                        role,
                      });
                      setSearch("");
                    }}
                  >
                    <Plus className="size-3.5" />
                    Gán
                  </Button>
                }
              />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-2">
        <h3 className="text-label text-muted-foreground">
          Giáo viên phụ trách ({detail.teachers.length})
        </h3>
        {detail.teachers.length === 0 && <ClassPanelEmpty message="Lớp chưa có giáo viên nào." />}
        {detail.teachers.map((teacher) => (
          <ClassPersonRow
            key={teacher.teacherId}
            name={teacher.fullName}
            avatarUrl={teacher.avatarUrl}
            gender={teacher.gender}
            subtitle={teacher.email}
            actions={
              <>
                <Badge variant={teacher.role === "lead" ? "default" : "secondary"}>
                  {CLASS_TEACHER_ROLE_LABELS[teacher.role]}
                </Badge>
                <Button
                  size="icon"
                  variant="ghost"
                  className="text-muted-foreground hover:text-destructive"
                  aria-label={`Gỡ ${teacher.fullName} khỏi lớp`}
                  disabled={removeMutation.isPending}
                  onClick={() =>
                    removeMutation.mutate({
                      classId: detail.id,
                      teacherId: teacher.teacherId,
                    })
                  }
                >
                  <UserMinus className="size-4" />
                </Button>
              </>
            }
          />
        ))}
      </section>
    </div>
  );
}
