"use client";

import { Button } from "@/components/ui/button";
import { useAuthUser } from "@/features/auth/hooks/use-auth-user";
import { LogIn } from "lucide-react";
import Link from "next/link";

import { UserDropdown } from "./user-dropdown";

export function NavbarAuthAction() {
  const { data: user } = useAuthUser();

  if (user) {
    return <UserDropdown variant="navbar" />;
  }

  return (
    <Button asChild className="min-h-11 rounded-full px-5 font-semibold">
      <Link href="/login" className="flex items-center gap-2">
        <LogIn className="size-4" aria-hidden="true" />
        <span>Đăng nhập</span>
      </Link>
    </Button>
  );
}
