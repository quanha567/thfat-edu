import { FadeInView } from "@/components/motion";
import { HolidayDecor } from "@/features/holiday/components/holiday-decor";
import { type ReactNode } from "react";

type TPageHeroProps = {
  title: ReactNode;
  description?: string;
  /** Khu vực dưới tiêu đề (bộ lọc, nút hành động...). */
  children?: ReactNode;
  className?: string;
};

/**
 * Đầu trang dùng chung cho các trang trong app (trừ trang chủ, admin và phòng thi): dải nền xanh
 * nhạt chuyển dần vào nền trang, tiêu đề lớn và mô tả ngắn. Đã chừa chỗ cho thanh điều hướng cố
 * định.
 */
export function PageHero({ title, description, children, className = "" }: TPageHeroProps) {
  return (
    <section data-page-hero className={`relative overflow-hidden pt-28 pb-6 md:pt-32 ${className}`}>
      <div
        aria-hidden="true"
        className="from-primary-100/80 via-primary-50/50 pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b to-transparent"
      />
      <div
        aria-hidden="true"
        className="bg-primary-200/40 pointer-events-none absolute -top-24 -right-16 -z-10 size-72 rounded-full blur-3xl"
      />

      <HolidayDecor slot="page-hero" />

      <div className="app-container relative">
        <FadeInView className="space-y-3">
          <h1
            data-holiday-text="title"
            className="text-h1 text-primary-900 font-extrabold tracking-tight text-balance"
          >
            {title}
          </h1>
          {description && (
            <p data-holiday-text="body" className="text-body-lg text-muted-foreground max-w-2xl">
              {description}
            </p>
          )}
        </FadeInView>

        {children && (
          <div data-holiday-panel className="mt-6">
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
