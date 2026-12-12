"use client";

import { PartTrends } from "@/components/progress";
import { useReducedMotion } from "framer-motion";

import { PROGRESS_COPY } from "../constants/progress.constants";
import { type TProgressTrendItem } from "../types";
import { formatScore, toPartTrends } from "../utils/progress.utils";

type TProgressPartCardProps = { trend: TProgressTrendItem[]; singleExamHint?: string };

/** Một đề chỉ hiện điểm dạng số kèm gợi ý; từ hai đề trở lên mới vẽ đường xu hướng. */
export function ProgressPartCard({
  trend,
  singleExamHint = PROGRESS_COPY.singleExamHint,
}: TProgressPartCardProps) {
  const shouldAnimate = !useReducedMotion();
  const parts = toPartTrends(trend);

  if (parts.length === 0) return null;

  return (
    <section
      aria-labelledby="progress-parts-title"
      className="border-border bg-card rounded-3xl border p-6 shadow-[var(--elevation-2)] sm:p-8"
    >
      <h2 id="progress-parts-title" className="text-h3 text-foreground font-bold">
        Tiến bộ từng phần
      </h2>
      <p className="text-muted-foreground mt-1 mb-4 text-xs">
        {trend.length < 2 ? singleExamHint : "Đề cũ → đề mới, tính theo % điểm tối đa của phần."}
      </p>

      {trend.length < 2 ? (
        <ul className="space-y-2 text-sm">
          {parts.map((part) => {
            const point = part.points.find((candidate) => candidate !== null);

            return (
              <li key={part.key} className="flex justify-between gap-2">
                <span className="text-foreground font-medium">{part.label}</span>
                {point && (
                  <span className="text-primary-700 font-bold">
                    {formatScore(point.earned)}/{formatScore(point.max)}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <PartTrends parts={parts} shouldAnimate={shouldAnimate} />
      )}
    </section>
  );
}
