"use client";

import { EASE_OUT, VIEWPORT_ONCE } from "@/lib/ease";
import { motion } from "framer-motion";
import { type PointerEvent, useState } from "react";

type TActivityLevel = 0 | 1 | 2 | 3 | 4;

const LEVEL_CLASS: Record<TActivityLevel, string> = {
  0: "bg-muted",
  1: "bg-primary-200",
  2: "bg-primary-400",
  3: "bg-primary-600",
  4: "bg-primary-800",
};

const LEVELS: TActivityLevel[] = [0, 1, 2, 3, 4];
const WEEKDAY_LABELS = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"];
const DAY_MS = 24 * 60 * 60 * 1000;
const READOUT_HINT = "Chạm hoặc rê vào một ô để xem chi tiết";

export function countToLevel(count: number): TActivityLevel {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count === 2) return 2;

  return count <= 4 ? 3 : 4;
}

function addDays({ startDate, days }: { startDate: string; days: number }): Date {
  return new Date(Date.parse(`${startDate}T00:00:00Z`) + days * DAY_MS);
}

function formatDayMonth(date: Date): string {
  const day = String(date.getUTCDate()).padStart(2, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");

  return `${day}/${month}`;
}

type TActivityHeatmapProps = {
  /** Mỗi phần tử là một tuần gồm 7 ngày (thứ 2 → chủ nhật); giá trị là số lượt nộp trong ngày. */
  weeks: number[][];
  activeDays: number;
  shouldAnimate: boolean;
  /**
   * Thứ 2 của tuần đầu (YYYY-MM-DD). Khi có, hiện dòng chi tiết lúc hover/chạm ô và bảng tóm tắt
   * theo tuần cho trình đọc màn hình; bản minh họa không truyền nên chỉ là hình trang trí.
   */
  startDate?: string;
};

type TGridProps = Pick<TActivityHeatmapProps, "weeks" | "shouldAnimate"> & {
  onPointer?: (event: PointerEvent<HTMLDivElement>) => void;
};

function ActivityGrid({ weeks, shouldAnimate, onPointer }: TGridProps) {
  return (
    <div
      aria-hidden="true"
      className="grid max-w-xl touch-pan-y grid-flow-col grid-rows-7 gap-1"
      style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}
      onPointerMove={onPointer}
      onPointerDown={onPointer}
    >
      {weeks.map((week, weekIndex) =>
        week.map((count, dayIndex) => (
          <motion.span
            key={`w${weekIndex}d${dayIndex}`}
            data-week={weekIndex}
            data-day={dayIndex}
            className={`aspect-square rounded-[3px] ${LEVEL_CLASS[countToLevel(count)]}`}
            initial={shouldAnimate ? { opacity: 0, scale: 0.4 } : false}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={VIEWPORT_ONCE}
            transition={{
              duration: 0.35,
              ease: EASE_OUT,
              delay: weekIndex * 0.04 + dayIndex * 0.01,
            }}
          />
        )),
      )}
    </div>
  );
}

function WeeklySummaryTable({ weeks, startDate }: { weeks: number[][]; startDate: string }) {
  return (
    <table className="sr-only">
      <caption>Số lượt nộp bài theo tuần</caption>
      <thead>
        <tr>
          <th scope="col">Tuần bắt đầu</th>
          <th scope="col">Số lượt nộp</th>
        </tr>
      </thead>
      <tbody>
        {weeks.map((week, weekIndex) => (
          <tr key={weekIndex}>
            <th scope="row">{formatDayMonth(addDays({ startDate, days: weekIndex * 7 }))}</th>
            <td>{week.reduce((sum, count) => sum + count, 0)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Lịch ngày làm đề kiểu GitHub kèm dòng tổng kết và chú giải mức. */
export function ActivityHeatmap({
  weeks,
  activeDays,
  shouldAnimate,
  startDate,
}: TActivityHeatmapProps) {
  const [readout, setReadout] = useState<string | null>(null);

  function handlePointer(event: PointerEvent<HTMLDivElement>) {
    if (!startDate || !(event.target instanceof HTMLElement)) return;

    const cell = event.target.closest<HTMLElement>("[data-week]");

    if (!cell) return;

    const weekIndex = Number(cell.dataset.week);
    const dayIndex = Number(cell.dataset.day);
    const count = weeks[weekIndex]?.[dayIndex] ?? 0;
    const date = addDays({ startDate, days: weekIndex * 7 + dayIndex });
    const label = `${WEEKDAY_LABELS[dayIndex]}, ${formatDayMonth(date)}/${date.getUTCFullYear()}`;

    setReadout(`${label}: ${count > 0 ? `${count} lượt nộp bài` : "chưa làm đề"}`);
  }

  return (
    <div>
      <p className="text-muted-foreground mb-2 text-xs">
        {activeDays} ngày có làm đề trong {weeks.length} tuần qua
      </p>
      <ActivityGrid
        weeks={weeks}
        shouldAnimate={shouldAnimate}
        onPointer={startDate ? handlePointer : undefined}
      />
      {startDate && (
        <>
          <p aria-hidden="true" className="text-muted-foreground mt-2 min-h-4 text-xs">
            {readout ?? READOUT_HINT}
          </p>
          <WeeklySummaryTable weeks={weeks} startDate={startDate} />
        </>
      )}
      <div
        aria-hidden="true"
        className="text-muted-foreground mt-2 flex items-center justify-end gap-1 text-xs"
      >
        <span className="mr-1">Ít</span>
        {LEVELS.map((level) => (
          <span key={level} className={`size-3 rounded-[3px] ${LEVEL_CLASS[level]}`} />
        ))}
        <span className="ml-1">Nhiều</span>
      </div>
    </div>
  );
}
