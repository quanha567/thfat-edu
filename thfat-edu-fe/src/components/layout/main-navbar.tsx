"use client";

import { BrandLogo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { useAuthUser } from "@/features/auth/hooks/use-auth-user";
import { HolidayDecor } from "@/features/holiday/components/holiday-decor";
import { HOME_NAV_LINKS } from "@/features/home/constants/home.data";
import { Menu } from "lucide-react";
import { useRef } from "react";

import { MobileNavSheet, type TMobileNavHandle } from "./mobile-nav-sheet";
import { NavbarAuthAction } from "./navbar-auth-action";
import { NavbarItem } from "./navbar-item";

export function MainNavbar() {
  const mobileNavRef = useRef<TMobileNavHandle>(null);
  const { data: user } = useAuthUser();
  const links = HOME_NAV_LINKS.filter((item) => !item.requiresAuth || user);

  return (
    <header className="fixed inset-x-0 top-3 z-50 w-full px-3 sm:px-6 lg:px-8">
      <div className="border-border/60 relative mx-auto flex h-16 max-w-[var(--container-max)] items-center justify-between rounded-full border bg-white/85 px-4 shadow-[var(--elevation-2)] backdrop-blur-md sm:px-6">
        <HolidayDecor slot="navbar" className="-z-10" />
        <BrandLogo
          theme="light"
          showSlogan
          size="md"
          className="[&_span:last-child]:max-sm:hidden"
        />

        <nav aria-label="Điều hướng chính" className="hidden items-center gap-1 lg:flex">
          {links.map((item) => (
            <NavbarItem key={item.label} item={item} />
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <NavbarAuthAction />
        </div>

        <div className="flex items-center lg:hidden">
          <Button
            variant="ghost"
            size="icon"
            className="text-foreground size-11"
            onClick={() => mobileNavRef.current?.toggle()}
          >
            <Menu className="size-6" aria-hidden="true" />
            <span className="sr-only">Mở menu</span>
          </Button>

          <MobileNavSheet ref={mobileNavRef} />
        </div>
      </div>
    </header>
  );
}
