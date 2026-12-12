"use client";

import { AdminPage } from "@/components/layout/admin";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUser } from "@/features/users/hooks/use-user";
import Link from "next/link";
import { parseAsStringLiteral, useQueryState } from "nuqs";

import { StudentAttemptsTab } from "./student-attempts-tab";
import { StudentProfileCard } from "./student-profile-card";
import { StudentProgressTab } from "./student-progress-tab";

const TABS = ["progress", "history"] as const;

export function StudentDetailContainer({ studentId }: { studentId: string }) {
  const { data: user, isLoading } = useUser(studentId);
  const [tab, setTab] = useQueryState("tab", parseAsStringLiteral(TABS).withDefault("progress"));

  if (isLoading) {
    return (
      <AdminPage title="Chi tiết học sinh">
        <Skeleton className="h-64 rounded-xl" />
      </AdminPage>
    );
  }

  if (!user || user.role !== "student") {
    return (
      <AdminPage title="Không tìm thấy học sinh">
        <Button asChild variant="outline" className="min-h-11 w-fit">
          <Link href="/admin/users?role=student">Về danh sách học sinh</Link>
        </Button>
      </AdminPage>
    );
  }

  return (
    <AdminPage title={user.fullName}>
      <div className="space-y-6">
        <StudentProfileCard student={user} />

        <Tabs value={tab} onValueChange={(value) => setTab(value as (typeof TABS)[number])}>
          <TabsList className="group-data-[orientation=horizontal]/tabs:h-12">
            <TabsTrigger value="progress" className="min-h-11 px-4">
              Tiến trình
            </TabsTrigger>
            <TabsTrigger value="history" className="min-h-11 px-4">
              Lịch sử làm bài
            </TabsTrigger>
          </TabsList>
          <TabsContent value="progress" className="pt-3">
            <StudentProgressTab studentId={studentId} />
          </TabsContent>
          <TabsContent value="history" className="pt-3">
            <StudentAttemptsTab studentId={studentId} />
          </TabsContent>
        </Tabs>
      </div>
    </AdminPage>
  );
}
