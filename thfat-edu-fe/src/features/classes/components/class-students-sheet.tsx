"use client";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { type Nullable } from "@thfat-edu/shared";

import { formatAcademicYear } from "../constants";
import { useClassDetail } from "../hooks/use-classes";
import { type TClass } from "../types";
import { ClassSessionsPanel } from "./class-sessions-panel";
import { ClassStudentsPanel } from "./class-students-panel";
import { ClassTeachersPanel } from "./class-teachers-panel";

export type TClassStudentsSheetProps = {
  target: Nullable<TClass>;
  onClose: () => void;
};

/** Chi tiết lớp: học sinh, giáo viên và thời khóa biểu trong ba tab. */
export function ClassStudentsSheet({ target, onClose }: TClassStudentsSheetProps) {
  const { data: detail, isLoading } = useClassDetail(target?.id ?? null);

  return (
    <Sheet open={Boolean(target)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="flex w-full flex-col gap-4 sm:max-w-md">
        <SheetHeader>
          <SheetTitle>
            Lớp {target?.code} · {target?.name}
          </SheetTitle>
          <SheetDescription>
            Năm học {target ? formatAcademicYear(target.academicYear) : ""}
            {detail ? ` · ${detail.students.length} học sinh` : ""}
          </SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
          {isLoading && <p className="text-muted-foreground text-xs">Đang tải...</p>}
          {detail && (
            <Tabs defaultValue="students" className="gap-4">
              <TabsList className="w-full">
                <TabsTrigger value="students">Học sinh</TabsTrigger>
                <TabsTrigger value="teachers">Giáo viên</TabsTrigger>
                <TabsTrigger value="schedule">Lịch học</TabsTrigger>
              </TabsList>
              <TabsContent value="students">
                <ClassStudentsPanel detail={detail} />
              </TabsContent>
              <TabsContent value="teachers">
                <ClassTeachersPanel detail={detail} />
              </TabsContent>
              <TabsContent value="schedule">
                <ClassSessionsPanel detail={detail} />
              </TabsContent>
            </Tabs>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
