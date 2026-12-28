"use client";

import { TextReveal } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { useAuthUser } from "@/features/auth/hooks/use-auth-user";
import { HolidayDecor } from "@/features/holiday/components/holiday-decor";
import { HolidayGreeting } from "@/features/holiday/components/holiday-greeting";
import { HolidayPetals } from "@/features/holiday/components/holiday-petals";
import { HOME_HERO_DATA } from "@/features/home/constants/home.data";
import { ArrowRight, ChevronDown, Play } from "lucide-react";
import Link from "next/link";

import { AttentionCta } from "./attention-cta";
import { HeroSlogan } from "./hero-slogan";
import { HeroVisual } from "./hero-visual";
import { HeroBackdrop } from "./home-decor";
import { PersonalStrip } from "./personal-strip";

export function HeroSection() {
  const { data: user } = useAuthUser();
  const isStudent = user?.role === "student";

  return (
    <section className="from-primary-200/80 via-primary-100/70 to-background relative overflow-hidden bg-gradient-to-b pt-32 pb-16 md:pt-40 md:pb-24 lg:min-h-[46rem] lg:pt-44 lg:pb-28">
      <HeroBackdrop />
      <HolidayDecor slot="hero" />
      <HolidayPetals />

      {/* `relative` không kèm z-index: để mix-blend-multiply của hình hero thấy được nền phía sau. */}
      <div className="app-container relative">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="flex flex-col items-start gap-6 lg:col-span-7">
            <HolidayGreeting />
            <HeroSlogan />

            <div data-holiday-text="body">
              <TextReveal
                as="p"
                text={HOME_HERO_DATA.description}
                delay={1}
                stagger={0.04}
                blur={6}
                className="text-body-lg text-muted-foreground max-w-2xl"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              {user ? (
                <AttentionCta href="/exams">
                  Chọn đề thi
                  <ArrowRight className="animate-cta-nudge size-4" aria-hidden="true" />
                </AttentionCta>
              ) : (
                <AttentionCta href="/login">
                  <Play className="size-4" aria-hidden="true" />
                  Thi thử V-SAT
                  <ArrowRight className="animate-cta-nudge size-4" aria-hidden="true" />
                </AttentionCta>
              )}

              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 rounded-full px-8 text-base font-medium"
              >
                <Link href={user ? "/leaderboard" : "#exam-preview"}>
                  {user ? "Xem bảng vinh danh" : "Khám phá nền tảng"}
                  {!user && <ChevronDown className="size-4" aria-hidden="true" />}
                </Link>
              </Button>
            </div>

            {!user && (
              <p data-holiday-text="body" className="text-muted-foreground text-sm">
                {HOME_HERO_DATA.accountHint}
              </p>
            )}
          </div>

          <div className="hidden lg:col-span-5 lg:-mr-24 lg:block xl:-mr-40">
            <HeroVisual />
          </div>
        </div>

        {isStudent && <PersonalStrip />}
      </div>
    </section>
  );
}
