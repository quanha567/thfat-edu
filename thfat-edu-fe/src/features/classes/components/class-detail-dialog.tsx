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
import { type Nullable } from "@thfat-edu/shared";

import { CLASS_STATUS_LABELS, formatAcademicYear } from "../constants";
import { useClassDetail } from "../hooks/use-classes";
import { type TClass } from "../types";
import { ClassSessionsPanel } from "./class-sessions-panel";
import { ClassStudentsPanel } from "./class-students-panel";
import { ClassTeachersPanel } from "./class-teachers-panel";

export type TClassDetailDialogProps = {
  target: Nullable<TClass>;
  onClose: () => void;
};

/** Chi tiết lớp: học sinh, giáo viên và thời khóa biểu trong ba tab. */
export function ClassDetailDialog({ target, onClose }: TClassDetailDialogProps) {
  const { data: detail, isLoading } = useClassDetail(target?.id ?? null);

  return (
    <Dialog open={Boolean(target)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex h-[80vh] flex-col gap-4 sm:max-w-2xl">
        <DialogHeader className="pr-6">
          <DialogTitle className="text-h4 flex items-center gap-2 leading-tight">
            Lớp {target?.code} · {target?.name}
            {target && (
              <Badge variant={target.status === "active" ? "default" : "secondary"}>
                {CLASS_STATUS_LABELS[target.status]}
              </Badge>
            )}
          </DialogTitle>
          <DialogDescription>
            Năm học {target ? formatAcademicYear(target.academicYear) : ""}
          </DialogDescription>
        </DialogHeader>

        {isLoading && (
          <div className="space-y-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        )}
        {detail && (
          <Tabs defaultValue="students" className="min-h-0 flex-1 gap-4">
            <TabsList className="w-full">
              <TabsTrigger value="students">Học sinh ({detail.students.length})</TabsTrigger>
              <TabsTrigger value="teachers">Giáo viên ({detail.teachers.length})</TabsTrigger>
              <TabsTrigger value="schedule">Lịch học ({detail.sessions.length})</TabsTrigger>
            </TabsList>
            <TabsContent value="students" className="min-h-0 overflow-y-auto pr-1">
              <ClassStudentsPanel detail={detail} />
            </TabsContent>
            <TabsContent value="teachers" className="min-h-0 overflow-y-auto pr-1">
              <ClassTeachersPanel detail={detail} />
            </TabsContent>
            <TabsContent value="schedule" className="min-h-0 overflow-y-auto pr-1">
              <ClassSessionsPanel detail={detail} />
            </TabsContent>
          </Tabs>
        )}
      </DialogContent>
    </Dialog>
  );
}
