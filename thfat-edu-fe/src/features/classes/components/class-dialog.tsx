"use client";

import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { type Nullable } from "@thfat-edu/shared";
import { useState } from "react";

import { CLASS_STATUS_LABELS, formatAcademicYear } from "../constants";
import { useClassDetail } from "../hooks/use-classes";
import { type TClass } from "../types";
import { ClassInfoForm } from "./class-info-form";
import { ClassSessionsPanel } from "./class-sessions-panel";
import { ClassStudentsPanel } from "./class-students-panel";
import { ClassTeachersPanel } from "./class-teachers-panel";

export type TClassDialogTab = "info" | "students" | "teachers" | "schedule";

export type TClassDialogProps = {
  /** Có giá trị thì sửa lớp đó, không thì tạo lớp mới. */
  target: Nullable<TClass>;
  initialTab: TClassDialogTab;
  onClose: () => void;
};

const TAB_TRIGGER_CLASS = cn(
  "relative -mb-px min-h-11 flex-none rounded-none border-0 border-b-2 border-transparent bg-transparent px-4 text-muted-foreground shadow-none after:hidden sm:flex-1",
  "hover:text-foreground focus-visible:ring-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:font-semibold data-[state=active]:text-foreground data-[state=active]:shadow-none",
);

function DetailSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-14 w-full" />
    </div>
  );
}

/** Một modal cho cả tạo lớp và sửa lớp: thông tin, học sinh, giáo viên, lịch học. */
export function ClassDialog({ target, initialTab, onClose }: TClassDialogProps) {
  const [tab, setTab] = useState<TClassDialogTab>(initialTab);
  const { data: detail } = useClassDetail(target?.id ?? null);

  if (!target) {
    return (
      <Dialog open onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="bg-card sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Tạo lớp học</DialogTitle>
            <DialogDescription>
              Lớp học là nhóm học sinh do Thầy Fat dạy, không phải lớp ở trường của học sinh.
            </DialogDescription>
          </DialogHeader>
          <ClassInfoForm editing={null} onCreated={onClose} onCancel={onClose} />
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className={cn(
          "flex flex-col gap-4 bg-card sm:max-w-2xl",
          tab !== "info" && "h-[min(80dvh,40rem)]",
        )}
      >
        <DialogHeader className="pr-6">
          <DialogTitle className="text-h4 flex items-center gap-2 leading-tight">
            Lớp {target.code} · {target.name}
            <Badge variant={target.status === "active" ? "default" : "secondary"}>
              {CLASS_STATUS_LABELS[target.status]}
            </Badge>
          </DialogTitle>
          <DialogDescription>Năm học {formatAcademicYear(target.academicYear)}</DialogDescription>
        </DialogHeader>

        <Tabs
          value={tab}
          onValueChange={(value) => setTab(value as TClassDialogTab)}
          className="min-h-0 flex-1 gap-4"
        >
          <TabsList
            variant="line"
            className="w-full [scrollbar-width:none] justify-start gap-0 overflow-x-auto overflow-y-hidden border-b p-0 group-data-[orientation=horizontal]/tabs:h-auto [&::-webkit-scrollbar]:hidden"
          >
            <TabsTrigger value="info" className={TAB_TRIGGER_CLASS}>
              Thông tin
            </TabsTrigger>
            <TabsTrigger value="students" className={TAB_TRIGGER_CLASS}>
              Học sinh{detail ? ` (${detail.students.length})` : ""}
            </TabsTrigger>
            <TabsTrigger value="teachers" className={TAB_TRIGGER_CLASS}>
              Giáo viên{detail ? ` (${detail.teachers.length})` : ""}
            </TabsTrigger>
            <TabsTrigger value="schedule" className={TAB_TRIGGER_CLASS}>
              Lịch học{detail ? ` (${detail.sessions.length})` : ""}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="info" className="-mx-1 min-h-0 overflow-y-auto px-1 py-1">
            <ClassInfoForm editing={target} onCreated={onClose} onCancel={onClose} />
          </TabsContent>
          <TabsContent value="students" className="-mx-1 min-h-0 overflow-y-auto px-1 py-1">
            {detail ? <ClassStudentsPanel detail={detail} /> : <DetailSkeleton />}
          </TabsContent>
          <TabsContent value="teachers" className="-mx-1 min-h-0 overflow-y-auto px-1 py-1">
            {detail ? <ClassTeachersPanel detail={detail} /> : <DetailSkeleton />}
          </TabsContent>
          <TabsContent value="schedule" className="-mx-1 min-h-0 overflow-y-auto px-1 py-1">
            {detail ? <ClassSessionsPanel detail={detail} /> : <DetailSkeleton />}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
