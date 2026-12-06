"use client";

import { FadeInView } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { useAuthUser } from "@/features/auth/hooks/use-auth-user";
import { HOME_CTA_DATA } from "@/features/home/constants/home.data";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { FlowingLines, GlassBubble } from "./home-decor";

export function CtaSection() {
  const { data: user } = useAuthUser();

  return (
    <section className="pt-4 pb-16 md:pb-20">
      <div className="app-container">
        <FadeInView className="from-primary-500 via-primary-700 to-primary-900 relative flex overflow-hidden rounded-3xl bg-gradient-to-br text-white">
          <div
            aria-hidden="true"
            className="bg-primary-300/40 pointer-events-none absolute -top-24 left-1/3 size-72 rounded-full blur-3xl"
          />
          <FlowingLines className="absolute inset-x-0 bottom-0 h-full w-full text-white/10" />
          <GlassBubble className="top-8 left-[46%] hidden size-6 md:block" />

          <div className="relative flex flex-1 flex-col items-start gap-6 p-8 sm:p-10 lg:p-14">
            <div className="max-w-xl space-y-3">
              <h2 className="text-h2 font-extrabold tracking-tight text-balance">
                {HOME_CTA_DATA.title}
              </h2>
              <p className="text-body-lg text-primary-100">
                {user ? HOME_CTA_DATA.studentDescription : HOME_CTA_DATA.guestDescription}
              </p>
            </div>

            <Button
              asChild
              size="lg"
              className="text-primary-700 hover:bg-primary-50 group h-12 rounded-full bg-white px-8 text-base font-semibold shadow-lg transition-transform hover:-translate-y-0.5"
            >
              <Link href={user ? "/exams" : "/login"}>
                {user ? "Chọn đề thi" : "Thi thử V-SAT"}
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </Button>
          </div>

          <div
            aria-hidden="true"
            className="relative m-4 hidden w-60 shrink-0 items-center justify-center rounded-[2rem] bg-white shadow-xl ring-1 ring-white/60 md:flex lg:m-5 lg:w-96"
          >
            <Image
              src="/images/home/cta-rocket.webp"
              alt=""
              width={480}
              height={480}
              className="size-48 mix-blend-multiply lg:size-72"
            />
          </div>
        </FadeInView>
      </div>
    </section>
  );
}
