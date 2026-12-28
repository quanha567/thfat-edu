"use client";

import { TextReveal } from "@/components/motion";
import { HOME_HERO_DATA } from "@/features/home/constants/home.data";
import { useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

/** Thời gian mỗi câu hiển thị, gồm cả thời gian chữ hiện dần (khoảng 2 giây). */
const SLOGAN_INTERVAL_MS = 5500;

const [firstSlogan] = HOME_HERO_DATA.slogans;

/**
 * Tiêu đề hero luân phiên nhiều câu slogan. Chiều cao giữ cố định bằng cách xếp mọi câu vào cùng
 * một ô lưới (các câu không hiện chỉ là bản ẩn). Dừng khi rê chuột; khi giảm chuyển động thì không
 * tự đổi câu.
 */
export function HeroSlogan() {
  const shouldReduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);

  const isRotating = !shouldReduceMotion && !isHovering;

  useEffect(() => {
    if (!isRotating) return;

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % HOME_HERO_DATA.slogans.length);
    }, SLOGAN_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isRotating]);

  return (
    <div
      className="flex flex-col items-start gap-2"
      onPointerEnter={() => setIsHovering(true)}
      onPointerLeave={() => setIsHovering(false)}
    >
      <h1 className="text-hero text-foreground font-extrabold tracking-tight">
        <span className="sr-only">{firstSlogan.join(" ")}</span>

        <span aria-hidden="true" className="grid">
          {HOME_HERO_DATA.slogans.map(([line1, line2]) => (
            <span key={line1} className="invisible col-start-1 row-start-1">
              <span className="block">{line1}</span>
              <span className="block">{line2}</span>
            </span>
          ))}

          <span className="col-start-1 row-start-1">
            <span className="block" data-holiday-text="title">
              <TextReveal
                key={index}
                text={HOME_HERO_DATA.slogans[index]?.[0] ?? ""}
                className="text-primary-900"
              />
            </span>
            <span className="block" data-holiday-text="accent">
              <TextReveal
                key={`${index}-2`}
                text={HOME_HERO_DATA.slogans[index]?.[1] ?? ""}
                delay={0.5}
                className="text-primary"
              />
            </span>
          </span>
        </span>
      </h1>
    </div>
  );
}
