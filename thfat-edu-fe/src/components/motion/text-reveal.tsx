"use client";

import { EASE_OUT } from "@/lib/ease";
import { motion, useInView, useReducedMotion, type Transition } from "framer-motion";
import { type ElementType, type ReactNode, useRef } from "react";

type TSplitMode = "word" | "char";

type TTextRevealProps = {
  /** Văn bản cần hiện. Truyền mảng để mỗi chuỗi nằm trên một dòng riêng. */
  text: string | string[];
  /** Thẻ gốc. Mặc định: "span". */
  as?: ElementType;
  className?: string;
  /** Hiện theo từ hoặc theo ký tự. Mặc định: "word". */
  split?: TSplitMode;
  /** Độ trễ giữa hai từ/ký tự liên tiếp, tính bằng giây. */
  stagger?: number;
  /** Độ trễ trước từ/ký tự đầu tiên, tính bằng giây. */
  delay?: number;
  /** Độ nhòe ban đầu, tính bằng px. */
  blur?: number;
  /** Khoảng trồi lên ban đầu. */
  yOffset?: string | number;
  /** Ghi đè lò xo của chuyển động trồi lên. */
  spring?: { stiffness?: number; damping?: number; mass?: number };
  /** Với `whileInView`: chỉ chạy lần đầu cuộn tới. */
  once?: boolean;
  /** Chờ cuộn tới mới chạy. Mặc định: chạy ngay khi vào trang. */
  whileInView?: boolean;
  children?: ReactNode;
};

/** Chậm và nặng hơn lò xo của UI có chủ đích: tiêu đề nên trôi vào, không bật như nút bấm. */
const DEFAULT_SPRING = { stiffness: 140, damping: 26, mass: 1.2 };

type TWordGroup = { text: string; trailing: string };

/** Tách một dòng thành các từ, mỗi từ mang theo khoảng trắng đứng sau nó. */
function toWordGroups(line: string): TWordGroup[] {
  const chunks = line.match(/\S+\s*|\s+/g) ?? [];

  return chunks.map((chunk) => {
    const text = chunk.replace(/\s+$/, "");

    return { text, trailing: chunk.slice(text.length) };
  });
}

type TUnit = { key: string; text: string; index: number };

type TGroup = { key: string; units: TUnit[] };

type TLine = { key: string; groups: TGroup[] };

/**
 * Đánh số thứ tự từng từ/ký tự trước khi render, để độ trễ so le là dữ liệu thuần, không phải biến
 * đổi lúc render.
 */
function buildLines(lines: string[], split: TSplitMode): TLine[] {
  let index = 0;
  const lineCounts = new Map<string, number>();

  return lines.map((line) => {
    const lineCount = lineCounts.get(line) ?? 0;
    lineCounts.set(line, lineCount + 1);
    const groupCounts = new Map<string, number>();

    const groups = toWordGroups(line).map((group) => {
      const whole = group.text + group.trailing;
      const groupCount = groupCounts.get(whole) ?? 0;
      groupCounts.set(whole, groupCount + 1);
      const groupKey = `${whole}-${groupCount}`;
      const parts = split === "char" ? Array.from(whole) : [whole];

      const units = parts.map((part, partIndex) => {
        const unit: TUnit = { key: `${groupKey}-${partIndex}`, text: part, index };
        index += 1;

        return unit;
      });

      return { key: groupKey, units };
    });

    return { key: `${line}-${lineCount}`, groups };
  });
}

export function TextReveal({
  text,
  as: Comp = "span",
  className,
  split = "word",
  stagger = 0.09,
  delay = 0,
  blur = 12,
  yOffset = "40%",
  spring,
  once = true,
  whileInView = false,
  children,
}: TTextRevealProps) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once, amount: 0.4 });
  const reduce = useReducedMotion();
  const shouldAnimate = whileInView ? inView : true;

  const lines = buildLines(Array.isArray(text) ? text : [text], split);
  const springConfig = { ...DEFAULT_SPRING, ...spring };

  function renderUnit(unit: TUnit) {
    const unitDelay = delay + unit.index * stagger;
    const initial = reduce ? { opacity: 0 } : { y: yOffset, opacity: 0, filter: `blur(${blur}px)` };
    const visible = reduce ? { opacity: 1 } : { y: 0, opacity: 1, filter: "blur(0px)" };
    const transition: Transition = reduce
      ? { opacity: { duration: 0.25, ease: EASE_OUT, delay: unitDelay * 0.3 } }
      : {
          y: { type: "spring", ...springConfig, delay: unitDelay },
          opacity: { duration: 0.7, ease: EASE_OUT, delay: unitDelay },
          filter: { duration: 0.9, ease: EASE_OUT, delay: unitDelay },
        };

    return (
      <motion.span
        key={unit.key}
        initial={initial}
        animate={shouldAnimate ? visible : initial}
        transition={transition}
        // `whitespace-pre` là bắt buộc: khoảng trắng cuối từ nằm trong inline-block sẽ bị co về 0.
        className="inline-block whitespace-pre will-change-transform"
      >
        {unit.text}
      </motion.span>
    );
  }

  return (
    <Comp ref={ref} className={className ? `block ${className}` : "block"}>
      {lines.map((line) => (
        <span key={line.key} className="block">
          {line.groups.map((group) =>
            split === "char" ? (
              // Ký tự hiện từng cái, nhưng mỗi từ nằm trong một inline-block để xuống dòng giữa các từ.
              <span key={group.key} className="inline-block whitespace-pre">
                {group.units.map(renderUnit)}
              </span>
            ) : (
              group.units.map(renderUnit)
            ),
          )}
        </span>
      ))}
      {children}
    </Comp>
  );
}
