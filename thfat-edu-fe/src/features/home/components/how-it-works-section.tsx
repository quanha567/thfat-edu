import { TextReveal } from "@/components/motion";
import { FadeInView } from "@/components/motion";
import { JOURNEY_DATA } from "@/features/home/constants/home-preview.data";
import { HOME_STEPS } from "@/features/home/constants/home.data";
import { ChevronRight } from "lucide-react";
import Image from "next/image";

import { HomeIcon } from "./home-icon";

/**
 * Hành trình 3 bước thật của học sinh, số bước nằm trên ảnh, mũi tên nối các thẻ trên desktop (spec
 * §4.5).
 */
export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="scroll-mt-20 py-12 md:py-16">
      <div className="app-container">
        <TextReveal
          as="h2"
          whileInView
          stagger={0.07}
          text={JOURNEY_DATA.title}
          className="text-h2 text-foreground font-extrabold tracking-tight"
        />

        <ol className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
          {HOME_STEPS.map((step, index) => (
            <li key={step.id} className="relative">
              <FadeInView
                delay={index * 0.1}
                className="border-border bg-card group flex h-full flex-col gap-5 rounded-3xl border p-5 shadow-[var(--elevation-2)] transition-transform duration-200 ease-out hover:-translate-y-1 lg:p-6"
              >
                <span className="from-primary-50 to-primary-100/70 relative flex h-40 items-center justify-center rounded-2xl bg-gradient-to-br lg:h-44">
                  <span className="bg-primary text-primary-foreground absolute top-3 left-3 flex size-9 items-center justify-center rounded-full text-base font-extrabold shadow-md">
                    {index + 1}
                  </span>

                  {step.imageSrc ? (
                    <Image
                      src={step.imageSrc}
                      alt=""
                      width={256}
                      height={256}
                      className="size-28 mix-blend-multiply transition-transform duration-300 group-hover:scale-105 lg:size-32"
                    />
                  ) : (
                    <HomeIcon name={step.iconName} />
                  )}
                </span>

                <div className="space-y-1.5">
                  <h3 className="text-h4 text-primary-900 font-bold">{step.title}</h3>
                  <p className="text-body-sm text-muted-foreground">{step.description}</p>
                </div>
              </FadeInView>

              {index < HOME_STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className="border-primary-200 bg-card text-primary absolute top-1/2 -right-7 z-10 hidden size-8 -translate-y-1/2 items-center justify-center rounded-full border shadow-sm md:flex lg:-right-8"
                >
                  <ChevronRight className="size-4" />
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
