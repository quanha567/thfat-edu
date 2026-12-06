"use client";

import {
  ACTIVITY_WEEKS,
  ANALYTICS_PREVIEW_DATA,
  type TActivityLevel,
} from "@/features/home/constants/home-preview.data";
import { EASE_OUT, VIEWPORT_ONCE } from "@/lib/ease";
import { motion } from "framer-motion";

const LEVEL_CLASS: Record<TActivityLevel, string> = {
  0: "bg-muted",
  1: "bg-primary-200",
  2: "bg-primary-400",
  3: "bg-primary-600",
  4: "bg-primary-800",
};

const LEVELS: TActivityLevel[] = [0, 1, 2, 3, 4];

const ACTIVE_DAYS = ANALYTICS_PREVIEW_DATA.activity.filter((cell) => cell.level > 0).length;

type TActivityHeatmapProps = { shouldAnimate: boolean };

function ActivityGrid({ shouldAnimate }: TActivityHeatmapProps) {
  return (
    <div
      className="grid max-w-xl grid-flow-col grid-rows-7 gap-1"
      style={{ gridTemplateColumns: `repeat(${ACTIVITY_WEEKS}, minmax(0, 1fr))` }}
    >
      {ANALYTICS_PREVIEW_DATA.activity.map((cell) => (
        <motion.span
          key={cell.id}
          className={`aspect-square rounded-[3px] ${LEVEL_CLASS[cell.level]}`}
          initial={shouldAnimate ? { opacity: 0, scale: 0.4 } : false}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.35, ease: EASE_OUT, delay: cell.week * 0.04 + cell.day * 0.01 }}
        />
      ))}
    </div>
  );
}

/** Lịch ngày làm đề kiểu GitHub kèm dòng tổng kết và chú giải mức. */
export function ActivityHeatmap({ shouldAnimate }: TActivityHeatmapProps) {
  return (
    <div>
      <p className="text-muted-foreground mb-2 text-xs">
        {ACTIVE_DAYS} ngày có làm đề trong {ACTIVITY_WEEKS} tuần qua
      </p>
      <ActivityGrid shouldAnimate={shouldAnimate} />
      <div className="text-muted-foreground mt-2 flex items-center justify-end gap-1 text-xs">
        <span className="mr-1">Ít</span>
        {LEVELS.map((level) => (
          <span key={level} className={`size-3 rounded-[3px] ${LEVEL_CLASS[level]}`} />
        ))}
        <span className="ml-1">Nhiều</span>
      </div>
    </div>
  );
}
