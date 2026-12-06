import { FadeInView, TextReveal } from "@/components/motion";
import { EXAM_PREVIEW_DATA } from "@/features/home/constants/home-preview.data";
import { Check } from "lucide-react";

import { ExamMock } from "./exam-mock";

export function ExamPreviewSection() {
  return (
    <section id="exam-preview" className="relative scroll-mt-20 py-16 md:py-24">
      <div className="app-container grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
        <FadeInView className="space-y-6 lg:col-span-5">
          <TextReveal
            as="h2"
            whileInView
            stagger={0.07}
            text={EXAM_PREVIEW_DATA.title}
            className="text-h2 text-primary-900 font-extrabold tracking-tight text-balance"
          />

          <ul className="space-y-3">
            {EXAM_PREVIEW_DATA.highlights.map((item) => (
              <li key={item} className="text-body-sm text-foreground flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="bg-primary-100 text-primary-700 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full"
                >
                  <Check className="size-3.5" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </FadeInView>

        <FadeInView delay={0.1} className="relative space-y-3 lg:col-span-7">
          <div
            aria-hidden="true"
            className="bg-primary-100/70 absolute -inset-4 -z-10 rounded-[2.5rem] blur-2xl"
          />
          <ExamMock />
          <p className="text-muted-foreground text-center text-xs">{EXAM_PREVIEW_DATA.badge}</p>
        </FadeInView>
      </div>
    </section>
  );
}
