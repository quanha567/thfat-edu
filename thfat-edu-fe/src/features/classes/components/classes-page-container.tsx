"use client";

import { AdminPage } from "@/components/layout/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { type Nullable } from "@thfat-edu/shared";
import { Plus } from "lucide-react";
import { useState } from "react";

import { useClasses } from "../hooks/use-classes";
import { type TClass } from "../types";
import { ClassDialog, type TClassDialogTab } from "./class-dialog";
import { ClassesTable } from "./classes-table";

type TDialogState = {
  /** Null = tạo lớp mới. */
  target: Nullable<TClass>;
  tab: TClassDialogTab;
};

export function ClassesPageContainer() {
  const [dialog, setDialog] = useState<Nullable<TDialogState>>(null);
  const { data } = useClasses({ limit: 1 });

  return (
    <AdminPage
      layout="fill"
      title="Lớp học"
      badge={
        <Badge variant="secondary" className="text-xs font-normal">
          {data?.total ?? 0} lớp
        </Badge>
      }
      actions={
        <Button
          size="sm"
          onClick={() => setDialog({ target: null, tab: "info" })}
          className="gap-1.5 text-xs font-semibold"
        >
          <Plus className="size-3.5" />
          <span>Tạo lớp học</span>
        </Button>
      }
    >
      <ClassesTable onManage={(item) => setDialog({ target: item, tab: "students" })} />
      {dialog && (
        <ClassDialog
          key={dialog.target?.id ?? "new"}
          target={dialog.target}
          initialTab={dialog.tab}
          onClose={() => setDialog(null)}
        />
      )}
    </AdminPage>
  );
}
