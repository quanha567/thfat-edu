import { FadeInView } from "@/components/motion";
import { HOME_METHOD_DATA } from "@/features/home/constants/home.data";
import Image from "next/image";

import { FlowingLines, GlassBubble } from "./home-decor";
import { HomeIcon } from "./home-icon";

export function MethodSection() {
  return (
    <section className="py-12 md:py-16">
      <div className="app-container">
        <div className="from-primary-600 via-primary-700 to-primary-900 relative overflow-hidden rounded-3xl bg-gradient-to-br p-6 text-white sm:p-10 lg:p-14">
          <FlowingLines className="absolute inset-x-0 bottom-0 h-3/4 w-full text-white/15" />
          <GlassBubble className="top-8 right-12 hidden size-8 md:block" />
          <GlassBubble className="bottom-10 left-[38%] hidden size-5 md:block" />
          <span
            aria-hidden="true"
            className="absolute top-10 right-1/4 hidden size-3 rounded-full bg-white/25 md:block"
          />

          <div className="relative max-w-2xl">
            <h2 className="text-h2 font-bold">{HOME_METHOD_DATA.title}</h2>
          </div>

          <ul className="relative mt-10 grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-6">
            {HOME_METHOD_DATA.principles.map((principle, index) => (
              <li key={principle.id}>
                <FadeInView
                  delay={index * 0.08}
                  className="text-foreground group relative flex h-full flex-col items-start gap-5 overflow-hidden rounded-3xl bg-white p-6 shadow-[var(--elevation-3)] transition-transform duration-200 ease-out hover:-translate-y-1 lg:p-8"
                >
                  <span
                    aria-hidden="true"
                    className="text-primary-100 absolute top-4 right-6 text-6xl leading-none font-black select-none"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  {principle.imageSrc ? (
                    <span className="bg-primary-50 ring-primary-100 relative inline-flex size-20 items-center justify-center rounded-2xl p-2 ring-1">
                      <Image
                        src={principle.imageSrc}
                        alt=""
                        width={256}
                        height={256}
                        className="size-full mix-blend-multiply"
                      />
                    </span>
                  ) : (
                    <HomeIcon name={principle.iconName} />
                  )}

                  <div className="relative space-y-2">
                    <h3 className="text-h3 text-primary-900 font-bold">{principle.title}</h3>
                    <p className="text-body-sm text-muted-foreground">{principle.description}</p>
                  </div>

                  <span
                    aria-hidden="true"
                    className="bg-primary mt-auto h-1 w-10 rounded-full transition-[width] duration-300 group-hover:w-20"
                  />
                </FadeInView>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
