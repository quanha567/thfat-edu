"use client";

import { ActivityHeatmap } from "@/components/progress";
import { useReducedMotion } from "framer-motion";

import { type TProgressResponse } from "../types";

type TProgressActivityCardProps = {
  activity: TProgressResponse["activity"];
  activeDays: number;
};

export function ProgressActivityCard({ activity, activeDays }: TProgressActivityCardProps) {
  const shouldAnimate = !useReducedMotion();

  return (
    <section
      aria-labelledby="progress-activity-title"
      className="border-border bg-card rounded-3xl border p-6 shadow-[var(--elevation-2)] sm:p-8"
    >
      <h2 id="progress-activity-title" className="text-h3 text-foreground mb-4 font-bold">
        Lịch luyện đề
      </h2>
      <ActivityHeatmap
        weeks={activity.weeks}
        activeDays={activeDays}
        startDate={activity.startDate}
        shouldAnimate={shouldAnimate}
      />
    </section>
  );
}
