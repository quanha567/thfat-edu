"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getStudentDetailHref } from "@/features/students/student-links";
import { useUsers } from "@/features/users/hooks/use-users";
import { Plus, Search, UserMinus } from "lucide-react";
import { useState } from "react";

import { useEnrollStudent, useUnenrollStudent } from "../hooks/use-class-mutations";
import { type TClassDetail } from "../types";
import { ClassPanelEmpty, ClassPersonRow } from "./class-person-row";

export type TClassStudentsPanelProps = {
  detail: TClassDetail;
};

export function ClassStudentsPanel({ detail }: TClassStudentsPanelProps) {
  const [search, setSearch] = useState("");
  const enrollMutation = useEnrollStudent();
  const unenrollMutation = useUnenrollStudent();

  const isActive = detail.status === "active";
  const keyword = search.trim();
  const { data: candidates, isFetching } = useUsers({
    role: "student",
    search: keyword,
    limit: 5,
  });
  const enrolledIds = new Set(detail.students.map((student) => student.userId));
  const suggestions = keyword
    ? (candidates?.items ?? []).filter((user) => !enrolledIds.has(user.id))
    : [];

  return (
    <div className="space-y-5">
      {isActive && (
        <section className="space-y-2">
          <div className="relative">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              className="pl-9"
              placeholder="Tìm học sinh theo tên, email hoặc mã để thêm vào lớp"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {keyword && suggestions.length === 0 && !isFetching && (
            <p className="text-muted-foreground px-1 text-xs">Không tìm thấy học sinh phù hợp.</p>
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
                  subtitle={`${user.studentProfile?.studentCode ?? user.email}${
                    user.currentClass ? ` · đang ở lớp ${user.currentClass.code}` : ""
                  }`}
                  actions={
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1"
                      disabled={enrollMutation.isPending}
                      onClick={() => {
                        enrollMutation.mutate({
                          classId: detail.id,
                          studentId: user.id,
                        });
                        setSearch("");
                      }}
                    >
                      <Plus className="size-3.5" />
                      {user.currentClass ? "Chuyển vào" : "Thêm"}
                    </Button>
                  }
                />
              ))}
            </div>
          )}
        </section>
      )}

      <section className="space-y-2">
        <h3 className="text-label text-muted-foreground">
          Danh sách học sinh ({detail.students.length})
        </h3>
        {detail.students.length === 0 && <ClassPanelEmpty message="Lớp chưa có học sinh nào." />}
        {detail.students.map((student) => (
          <ClassPersonRow
            key={student.userId}
            href={getStudentDetailHref(student.userId)}
            name={student.fullName}
            avatarUrl={student.avatarUrl}
            gender={student.gender}
            subtitle={student.studentCode ?? "Chưa có mã"}
            actions={
              <Button
                size="icon"
                variant="ghost"
                className="text-muted-foreground hover:text-destructive"
                aria-label={`Đưa ${student.fullName} ra khỏi lớp`}
                disabled={unenrollMutation.isPending}
                onClick={() =>
                  unenrollMutation.mutate({
                    classId: detail.id,
                    studentId: student.userId,
                  })
                }
              >
                <UserMinus className="size-4" />
              </Button>
            }
          />
        ))}
      </section>
    </div>
  );
}
