"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useAuthUser } from "@/features/auth/hooks/use-auth-user";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useMySchedule } from "../hooks/use-my-schedule";
import { WeeklySchedule } from "./weekly-schedule";

const SUNDAY_JS_DAY = 0;
const SUNDAY_API_DAY = 7;

/** `Date.getDay()` tính Chủ nhật = 0; API tính thứ Hai = 1 … Chủ nhật = 7. */
function getTodayDayOfWeek(now: Date = new Date()): number {
  const day = now.getDay();

  return day === SUNDAY_JS_DAY ? SUNDAY_API_DAY : day;
}

export function SchedulePageContent() {
  const { data: user, isLoading: isUserLoading } = useAuthUser();
  const router = useRouter();
  const canHaveSchedule = user?.role === "student" || user?.role === "teacher";
  const { data, isLoading, isError } = useMySchedule(canHaveSchedule);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace("/login");
    }
  }, [user, isUserLoading, router]);

  const items = data?.items ?? [];
  const classCount = new Set(items.map((item) => item.classId)).size;

  function renderBody() {
    if (isUserLoading || isLoading) {
      return <Skeleton className="h-64 rounded-xl" />;
    }

    if (user && !canHaveSchedule) {
      return (
        <p className="text-muted-foreground text-sm">
          Lịch học chỉ dành cho học sinh và giáo viên.
        </p>
      );
    }

    if (isError) {
      return <p className="text-destructive text-sm">Không thể tải lịch học. Vui lòng thử lại.</p>;
    }

    if (items.length === 0) {
      return (
        <p className="text-muted-foreground text-sm">
          {user?.role === "teacher"
            ? "Bạn chưa được gán lớp nào có thời khóa biểu."
            : "Bạn chưa được xếp lớp hoặc lớp chưa có thời khóa biểu."}
        </p>
      );
    }

    return <WeeklySchedule items={items} showClass={classCount > 1} today={getTodayDayOfWeek()} />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-foreground text-2xl font-bold">Lịch học</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Thời khóa biểu hàng tuần của {user?.role === "teacher" ? "các lớp bạn dạy" : "lớp bạn"}.
        </p>
      </div>
      {renderBody()}
    </div>
  );
}
