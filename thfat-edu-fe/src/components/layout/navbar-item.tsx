"use client";

import { type TNavigationItem } from "@/features/home/constants/home.data";
import Link from "next/link";
import { usePathname } from "next/navigation";

type TNavbarItemProps = {
  item: TNavigationItem;
};

export function NavbarItem({ item }: TNavbarItemProps) {
  const pathname = usePathname();
  const isActive = item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);

  return (
    <Link
      href={item.href}
      aria-current={isActive ? "page" : undefined}
      className={`focus-visible:ring-ring relative inline-flex min-h-11 items-center px-3 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none ${
        isActive
          ? "text-primary after:bg-primary font-semibold after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:rounded-full"
          : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {item.label}
    </Link>
  );
}
