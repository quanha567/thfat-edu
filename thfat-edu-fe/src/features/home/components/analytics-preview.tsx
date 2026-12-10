"use client";

import { FadeInView } from "@/components/motion";
import { ActivityHeatmap, PartTrends } from "@/components/progress";
import { useAuthUser } from "@/features/auth/hooks/use-auth-user";
import { ANALYTICS_PREVIEW_DATA } from "@/features/home/constants/home-preview.data";
import { useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

/**
 * Khối minh họa theo dõi luyện đề: lịch ngày làm đề kiểu GitHub và tiến bộ theo từng phần. Dữ liệu
 * mẫu cố định, gắn nhãn rõ (spec §4.7); học sinh đã đăng nhập có nút sang trang tiến trình thật.
 */
export function AnalyticsPreview({ className = "" }: { className?: string }) {
  const shouldAnimate = !useReducedMotion();
  const { data: user } = useAuthUser();

  return (
    <FadeInView
      className={`border-border bg-card rounded-3xl border p-6 shadow-[var(--elevation-2)] sm:p-8 ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="text-h3 text-foreground font-bold">{ANALYTICS_PREVIEW_DATA.title}</h2>
        <span className="bg-gold-100 text-gold-800 text-xxs rounded-full px-2.5 py-1 font-semibold">
          {ANALYTICS_PREVIEW_DATA.badge}
        </span>
      </div>

      <div aria-hidden="true" className="mt-6 space-y-6">
        <ActivityHeatmap
          weeks={ANALYTICS_PREVIEW_DATA.activity}
          activeDays={ANALYTICS_PREVIEW_DATA.activeDays}
          shouldAnimate={shouldAnimate}
        />

        <div className="border-border border-t pt-5">
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <p className="text-foreground text-sm font-semibold">
              Tiến bộ qua {ANALYTICS_PREVIEW_DATA.examCount} đề gần nhất
            </p>
            <p className="text-muted-foreground hidden text-xs sm:block">
              Điểm từng phần, đề cũ → đề mới
            </p>
          </div>
          <PartTrends parts={ANALYTICS_PREVIEW_DATA.parts} shouldAnimate={shouldAnimate} />
        </div>
      </div>

      {user?.role === "student" && (
        <Link
          href="/progress"
          className="text-primary-700 focus-visible:ring-ring mt-4 inline-flex min-h-11 items-center gap-1 rounded-md text-sm font-semibold hover:underline focus-visible:ring-2 focus-visible:outline-none"
        >
          Xem tiến trình của bạn
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      )}
    </FadeInView>
  );
}
