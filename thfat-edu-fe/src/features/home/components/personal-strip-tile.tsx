import { ArrowRight } from "lucide-react";
import Link from "next/link";

type TPersonalStripTileProps = {
  label: string;
  title: string;
  detail?: string;
  href: string;
};

export function PersonalStripTile({ label, title, detail, href }: TPersonalStripTileProps) {
  return (
    <Link
      href={href}
      className="border-border bg-card hover:border-primary-300 focus-visible:ring-ring group flex min-h-11 flex-col gap-1 rounded-2xl border p-4 shadow-xs transition-colors focus-visible:ring-2 focus-visible:outline-none"
    >
      <span className="text-primary-700 text-xs font-semibold tracking-wide uppercase">
        {label}
      </span>
      <span className="text-foreground text-body font-semibold">{title}</span>
      {detail && <span className="text-muted-foreground text-sm">{detail}</span>}
      <span className="text-primary mt-auto inline-flex items-center gap-1 pt-2 text-sm font-semibold">
        Mở
        <ArrowRight
          className="size-3.5 transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}
