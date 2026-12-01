"use client";

import { AdminPageHeader } from "@/components/layout/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { type Nullable } from "@thfat-edu/shared";
import { Plus } from "lucide-react";
import { useState } from "react";

import { useClasses } from "../hooks/use-classes";
import { type TClass } from "../types";
import { ClassFormDialog } from "./class-form-dialog";
import { ClassStudentsSheet } from "./class-students-sheet";
import { ClassesTable } from "./classes-table";

export function ClassesPageContainer() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<Nullable<TClass>>(null);
  const [viewing, setViewing] = useState<Nullable<TClass>>(null);
  const { data } = useClasses({ limit: 1 });

  function openForm(item: Nullable<TClass>) {
    setEditing(item);
    setIsFormOpen(true);
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-4 overflow-hidden p-4 md:p-6 lg:px-8 lg:py-6">
      <AdminPageHeader
        title="Lớp học"
        badge={
          <Badge variant="secondary" className="text-xs font-normal">
            {data?.total ?? 0} lớp
          </Badge>
        }
        actions={
          <Button
            size="sm"
            onClick={() => openForm(null)}
            className="gap-1.5 text-xs font-semibold"
          >
            <Plus className="size-3.5" />
            <span>Tạo lớp học</span>
          </Button>
        }
      />
      <div className="flex min-h-0 flex-1 flex-col">
        <ClassesTable onViewStudents={setViewing} onEdit={openForm} />
      </div>
      {isFormOpen && (
        <ClassFormDialog
          key={editing?.id ?? "new"}
          isOpen
          editing={editing}
          onClose={() => setIsFormOpen(false)}
        />
      )}
      <ClassStudentsSheet target={viewing} onClose={() => setViewing(null)} />
    </div>
  );
}
