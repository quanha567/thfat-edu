"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUsers } from "@/features/users/hooks/use-users";
import { Plus, UserMinus } from "lucide-react";
import { useState } from "react";

import { useEnrollStudent, useUnenrollStudent } from "../hooks/use-class-mutations";
import { type TClassDetail } from "../types";

export type TClassStudentsPanelProps = {
  detail: TClassDetail;
};

export function ClassStudentsPanel({ detail }: TClassStudentsPanelProps) {
  const [search, setSearch] = useState("");
  const enrollMutation = useEnrollStudent();
  const unenrollMutation = useUnenrollStudent();

  const isActive = detail.status === "active";
  const keyword = search.trim();
  const { data: candidates } = useUsers({ role: "student", search: keyword, limit: 5 });
  const enrolledIds = new Set(detail.students.map((student) => student.userId));
  const suggestions = keyword
    ? (candidates?.items ?? []).filter((user) => !enrolledIds.has(user.id))
    : [];

  return (
    <div className="space-y-4">
      {isActive && (
        <div className="space-y-2">
          <Input
            placeholder="Tìm học sinh theo tên, email hoặc mã để thêm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {suggestions.map((user) => (
            <div key={user.id} className="flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <div className="text-foreground truncate font-medium">{user.fullName}</div>
                <div className="text-muted-foreground truncate">
                  {user.studentProfile?.studentCode ?? user.email}
                  {user.currentClass ? ` · đang ở lớp ${user.currentClass.code}` : ""}
                </div>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="gap-1 text-xs"
                disabled={enrollMutation.isPending}
                onClick={() => enrollMutation.mutate({ classId: detail.id, studentId: user.id })}
              >
                <Plus className="size-3.5" />
                {user.currentClass ? "Chuyển vào" : "Thêm"}
              </Button>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-1">
        {detail.students.length === 0 && (
          <p className="text-muted-foreground text-xs italic">Lớp chưa có học sinh nào.</p>
        )}
        {detail.students.map((student) => (
          <div key={student.userId} className="flex items-center justify-between gap-2 py-1.5">
            <div className="min-w-0 text-xs">
              <div className="text-foreground truncate font-medium">{student.fullName}</div>
              <div className="text-muted-foreground truncate font-mono">
                {student.studentCode ?? "Chưa có mã"}
              </div>
            </div>
            <Button
              size="icon"
              variant="ghost"
              aria-label={`Đưa ${student.fullName} ra khỏi lớp`}
              disabled={unenrollMutation.isPending}
              onClick={() =>
                unenrollMutation.mutate({ classId: detail.id, studentId: student.userId })
              }
            >
              <UserMinus className="size-4" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
