"use client";

import { ANALYTICS_PREVIEW_DATA } from "@/features/home/constants/home-preview.data";
import { EASE_OUT, VIEWPORT_ONCE } from "@/lib/ease";
import { motion } from "framer-motion";

type TPart = (typeof ANALYTICS_PREVIEW_DATA.parts)[number];

type TPartTrendProps = { part: TPart; index: number; shouldAnimate: boolean };

const SPARK_W = 120;
const SPARK_H = 32;

function buildSpark(part: TPart): { points: string; lastY: number } {
  const low = Math.min(...part.scores);
  const range = Math.max(...part.scores) - low || 1;
  const step = SPARK_W / (part.scores.length - 1);
  const coords = part.scores.map((score, index) => ({
    x: index * step,
    y: SPARK_H - 4 - ((score - low) / range) * (SPARK_H - 8),
  }));

  return {
    points: coords.map((point) => `${point.x},${point.y}`).join(" "),
    lastY: coords[coords.length - 1]?.y ?? 0,
  };
}

function PartTrend({ part, index, shouldAnimate }: TPartTrendProps) {
  const { points, lastY } = buildSpark(part);
  const first = part.scores[0] ?? 0;
  const last = part.scores[part.scores.length - 1] ?? 0;
  const transition = { duration: 1, ease: EASE_OUT, delay: 0.4 + index * 0.15 };

  return (
    <li>
      <div className="mb-1 flex flex-wrap items-center justify-between gap-x-2 text-sm">
        <span className="text-foreground font-medium">{part.label}</span>
        <span className="ml-auto flex items-center gap-2">
          <span className="text-primary-700 font-bold">
            {last}/{part.max}
          </span>
          <span className="bg-primary-100 text-primary-800 text-xxs rounded-full px-2 py-0.5 font-bold">
            +{last - first} điểm
          </span>
        </span>
      </div>

      <div className="relative">
        <motion.svg
          viewBox={`0 0 ${SPARK_W} ${SPARK_H}`}
          preserveAspectRatio="none"
          className="h-9 w-full overflow-visible"
          initial={shouldAnimate ? { clipPath: "inset(0 100% 0 0)" } : false}
          whileInView={{ clipPath: "inset(-4px -4px -4px -4px)" }}
          viewport={VIEWPORT_ONCE}
          transition={transition}
        >
          <polygon
            points={`0,${SPARK_H} ${points} ${SPARK_W},${SPARK_H}`}
            className="fill-primary-100/70"
          />
          <polyline
            points={points}
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            className="stroke-primary"
          />
        </motion.svg>
        <motion.span
          className="bg-card border-primary absolute right-0 size-2.5 translate-x-1/2 -translate-y-1/2 rounded-full border-2"
          style={{ top: `${(lastY / SPARK_H) * 100}%` }}
          initial={shouldAnimate ? { opacity: 0, scale: 0 } : false}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.3, delay: transition.delay + transition.duration }}
        />
      </div>
    </li>
  );
}

/** Biểu đồ đường tiến bộ từng phần của đề qua các đề gần nhất. */
export function PartTrends({ shouldAnimate }: { shouldAnimate: boolean }) {
  return (
    <ul className="space-y-4">
      {ANALYTICS_PREVIEW_DATA.parts.map((part, index) => (
        <PartTrend key={part.label} part={part} index={index} shouldAnimate={shouldAnimate} />
      ))}
    </ul>
  );
}
