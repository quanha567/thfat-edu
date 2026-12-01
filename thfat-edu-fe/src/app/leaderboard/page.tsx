import { MainFooter, MainNavbar } from "@/components/layout";
import type { Metadata } from "next";
import { Suspense } from "react";

import { LeaderboardClient } from "./leaderboard-client";

export const metadata: Metadata = {
  title: "Bảng Vinh Danh Theo Đề Thi",
  description:
    "Vinh danh những học sinh đạt điểm số cao nhất ở từng đề thi thử V-SAT môn Hóa học tại TH FAT EDU.",
  alternates: {
    canonical: "/leaderboard",
  },
};

export default function LeaderboardPage() {
  return (
    <div className="bg-background text-foreground selection:bg-primary-600 flex min-h-dvh min-h-screen flex-col selection:text-white">
      <MainNavbar />
      <main className="bg-card flex flex-1 flex-col">
        <Suspense>
          <LeaderboardClient />
        </Suspense>
      </main>
      <MainFooter />
    </div>
  );
}
