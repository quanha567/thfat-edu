"use client";

import { FadeInView } from "@/components/motion";
import { ANALYTICS_PREVIEW_DATA } from "@/features/home/constants/home-preview.data";
import { useReducedMotion } from "framer-motion";

import { ActivityHeatmap } from "./activity-heatmap";
import { PartTrends } from "./part-trends";

/**
 * Khối minh họa theo dõi luyện đề: lịch ngày làm đề kiểu GitHub và tiến bộ theo từng phần. Dữ liệu
 * mẫu cố định, gắn nhãn rõ (spec §4.7).
 */
export function AnalyticsPreview({ className = "" }: { className?: string }) {
  const shouldAnimate = !useReducedMotion();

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
        <ActivityHeatmap shouldAnimate={shouldAnimate} />

        <div className="border-border border-t pt-5">
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <p className="text-foreground text-sm font-semibold">
              Tiến bộ qua {ANALYTICS_PREVIEW_DATA.examCount} đề gần nhất
            </p>
            <p className="text-muted-foreground hidden text-xs sm:block">
              Điểm từng phần, đề cũ → đề mới
            </p>
          </div>
          <PartTrends shouldAnimate={shouldAnimate} />
        </div>
      </div>
    </FadeInView>
  );
}
