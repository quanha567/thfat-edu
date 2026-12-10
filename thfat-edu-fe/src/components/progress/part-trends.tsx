"use client";

import { EASE_OUT, VIEWPORT_ONCE } from "@/lib/ease";
import { motion } from "framer-motion";

import { type TPartTrendData } from "./progress-chart.types";

type TPartTrendProps = { part: TPartTrendData; index: number; shouldAnimate: boolean };

const SPARK_W = 120;
const SPARK_H = 32;

type TFilledPoint = { earned: number; max: number; slot: number };

function formatPoints(value: number): string {
  return String(Number(value.toFixed(2)));
}

function collectFilledPoints(part: TPartTrendData): TFilledPoint[] {
  return part.points.flatMap((point, slot) => (point ? [{ ...point, slot }] : []));
}

/** Vẽ theo % điểm tối đa của phần, nên các đề có thang điểm khác nhau vẫn so sánh được. */
function buildSpark({ filled, slotCount }: { filled: TFilledPoint[]; slotCount: number }) {
  const ratios = filled.map((point) => (point.max > 0 ? point.earned / point.max : 0));
  const low = Math.min(...ratios);
  const range = Math.max(...ratios) - low || 1;
  const step = slotCount > 1 ? SPARK_W / (slotCount - 1) : 0;
  const coords = filled.map((point, index) => ({
    x: point.slot * step,
    y: SPARK_H - 4 - (((ratios[index] ?? 0) - low) / range) * (SPARK_H - 8),
  }));

  return {
    points: coords.map((coord) => `${coord.x},${coord.y}`).join(" "),
    last: coords[coords.length - 1] ?? { x: SPARK_W, y: 0 },
  };
}

/** Chênh điểm thô chỉ có nghĩa khi hai đầu cùng thang điểm tối đa. */
function describeDelta(filled: TFilledPoint[]): { text: string; positive: boolean } | null {
  const first = filled[0];
  const last = filled[filled.length - 1];

  if (!first || !last || first === last || first.max !== last.max) return null;

  const diff = Number((last.earned - first.earned).toFixed(2));

  return { text: `${diff > 0 ? "+" : ""}${formatPoints(diff)} điểm`, positive: diff > 0 };
}

function PartTrend({ part, index, shouldAnimate }: TPartTrendProps) {
  const filled = collectFilledPoints(part);
  const latest = filled[filled.length - 1];
  const delta = describeDelta(filled);
  const transition = { duration: 1, ease: EASE_OUT, delay: 0.4 + index * 0.15 };
  const spark = filled.length >= 2 ? buildSpark({ filled, slotCount: part.points.length }) : null;

  return (
    <li>
      <div className="mb-1 flex flex-wrap items-center justify-between gap-x-2 text-sm">
        <span className="text-foreground font-medium">{part.label}</span>
        <span className="ml-auto flex items-center gap-2">
          {latest && (
            <span className="text-primary-700 font-bold">
              {formatPoints(latest.earned)}/{formatPoints(latest.max)}
            </span>
          )}
          {delta && (
            <span
              className={`text-xxs rounded-full px-2 py-0.5 font-bold ${
                delta.positive
                  ? "bg-primary-100 text-primary-800"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {delta.text}
            </span>
          )}
        </span>
      </div>

      {spark && (
        <div aria-hidden="true" className="relative">
          <motion.svg
            viewBox={`0 0 ${SPARK_W} ${SPARK_H}`}
            preserveAspectRatio="none"
            className="h-9 w-full overflow-visible"
            initial={shouldAnimate ? { clipPath: "inset(0 100% 0 0)" } : false}
            whileInView={{ clipPath: "inset(-4px -4px -4px -4px)" }}
            viewport={VIEWPORT_ONCE}
            transition={transition}
          >
            <polyline
              points={spark.points}
              fill="none"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              className="stroke-primary"
            />
          </motion.svg>
          <motion.span
            className="bg-card border-primary absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
            style={{
              left: `${(spark.last.x / SPARK_W) * 100}%`,
              top: `${(spark.last.y / SPARK_H) * 100}%`,
            }}
            initial={shouldAnimate ? { opacity: 0, scale: 0 } : false}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.3, delay: transition.delay + transition.duration }}
          />
        </div>
      )}
    </li>
  );
}

/** Biểu đồ đường tiến bộ từng phần của đề qua các đề gần nhất. */
export function PartTrends({
  parts,
  shouldAnimate,
}: {
  parts: TPartTrendData[];
  shouldAnimate: boolean;
}) {
  return (
    <ul className="space-y-4">
      {parts.map((part, index) => (
        <PartTrend key={part.key} part={part} index={index} shouldAnimate={shouldAnimate} />
      ))}
    </ul>
  );
}
