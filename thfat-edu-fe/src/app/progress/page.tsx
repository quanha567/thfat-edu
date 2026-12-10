import { MainFooter, MainNavbar } from "@/components/layout";
import { ProgressPageContent } from "@/features/progress/components/progress-page-content";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tiến trình luyện đề | ThFat Edu",
  description: "Lịch luyện đề và điểm số qua các đề gần nhất của bạn.",
  alternates: {
    canonical: "/progress",
  },
};

export default function ProgressPage() {
  return (
    <div className="bg-background text-foreground selection:bg-primary-600 flex min-h-screen flex-col selection:text-white">
      <MainNavbar />
      <main className="flex-1">
        <ProgressPageContent />
      </main>
      <MainFooter />
    </div>
  );
}
