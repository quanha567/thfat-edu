import { Button } from "@/components/ui/button";
import Link from "next/link";
import { type ReactNode } from "react";

type TAttentionCtaProps = {
  href: string;
  children: ReactNode;
};

/**
 * Nút hành động chính của hero có chuyển động thu hút, gọn và sạch:
 *
 * 1. Hai vòng sóng lan tỏa từ viền nút rồi mờ dần (so le nhau),
 * 2. Vệt sáng quét ngang qua mặt nút,
 * 3. Hover thì nút nâng nhẹ, bấm thì thu nhẹ.
 *
 * Mọi chuyển động chỉ đổi `transform`/`opacity` và tắt khi giảm chuyển động (xem `globals.css`).
 */
export function AttentionCta({ href, children }: TAttentionCtaProps) {
  return (
    <span className="group relative inline-flex">
      <span
        aria-hidden="true"
        className="border-primary animate-cta-ping pointer-events-none absolute inset-0 rounded-full border-2"
      />
      <span
        aria-hidden="true"
        className="border-primary animate-cta-ping pointer-events-none absolute inset-0 rounded-full border-2 [animation-delay:1.2s]"
      />

      <Button
        asChild
        size="lg"
        className="shadow-primary/30 relative h-12 overflow-hidden rounded-full px-8 text-base font-semibold shadow-lg transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-active:translate-y-0 group-active:scale-[0.98]"
      >
        <Link href={href}>
          {children}
          <span
            aria-hidden="true"
            className="animate-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent"
          />
        </Link>
      </Button>
    </span>
  );
}
