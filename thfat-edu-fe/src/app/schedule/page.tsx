import { MainFooter, MainNavbar } from "@/components/layout";
import { SchedulePageContent } from "@/features/schedule/components/schedule-page-content";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lịch học | ThFat Edu",
  description: "Thời khóa biểu hàng tuần của lớp học.",
  alternates: {
    canonical: "/schedule",
  },
};

export default function SchedulePage() {
  return (
    <div className="bg-background text-foreground selection:bg-primary-600 flex min-h-screen flex-col selection:text-white">
      <MainNavbar />
      <main className="flex-1 bg-neutral-50/60 pt-16">
        <SchedulePageContent />
      </main>
      <MainFooter />
    </div>
  );
}
