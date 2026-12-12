"use client";

import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenuButton } from "@/components/ui/sidebar";
import { UserAvatar } from "@/components/user-avatar";
import { useAuthUser } from "@/features/auth/hooks/use-auth-user";
import { useLogout } from "@/features/auth/hooks/use-logout";
import type { TAuthUser, TUserRole } from "@/features/auth/types";
import { cn } from "@/lib/utils";
import {
  CalendarDays,
  ChevronDown,
  ChevronsUpDown,
  Home,
  LogOut,
  ShieldCheck,
  TrendingUp,
  User,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export type TUserDropdownVariant = "admin" | "navbar" | "sidebar";

export type TUserDropdownProps = {
  variant?: TUserDropdownVariant;
  align?: "start" | "center" | "end";
  side?: "top" | "right" | "bottom" | "left";
  sideOffset?: number;
  className?: string;
};

function getRoleLabel(role: TUserRole): string {
  if (role === "admin") {
    return "Quản trị viên";
  }

  if (role === "teacher") {
    return "Giáo viên";
  }

  return "Học viên";
}

function renderRoleBadge(role: TUserRole): ReactNode {
  if (role === "admin") {
    return (
      <Badge
        variant="outline"
        className="border-primary-200/80 bg-primary-50 text-primary-700 text-xxs font-semibold tracking-wide"
      >
        Quản trị viên
      </Badge>
    );
  }

  if (role === "teacher") {
    return (
      <Badge
        variant="outline"
        className="border-primary-200/80 bg-primary-50 text-primary-700 text-xxs font-semibold tracking-wide"
      >
        Giáo viên
      </Badge>
    );
  }

  return (
    <Badge
      variant="outline"
      className="border-muted bg-muted text-muted-foreground text-xxs font-semibold tracking-wide"
    >
      Học viên
    </Badge>
  );
}

function renderTrigger(
  variant: TUserDropdownVariant,
  user: TAuthUser,
  className?: string,
): ReactNode {
  if (variant === "sidebar") {
    return (
      <SidebarMenuButton
        size="lg"
        className={cn(
          "data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground group/user-sidebar",
          className,
        )}
      >
        <div className="ring-primary-500/20 relative flex size-8 shrink-0 items-center justify-center rounded-full shadow-2xs ring-2">
          <UserAvatar
            src={user.avatarUrl}
            name={user.fullName ?? undefined}
            gender={user.gender}
            size="default"
          />
        </div>
        <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
          <span className="text-sidebar-foreground truncate font-semibold">
            {user.fullName || "Tài khoản"}
          </span>
          <span className="text-sidebar-foreground/70 truncate text-xs">{user.email}</span>
        </div>
        <ChevronsUpDown className="text-sidebar-foreground/60 ml-auto size-4 group-data-[collapsible=icon]:hidden" />
      </SidebarMenuButton>
    );
  }

  if (variant === "navbar") {
    return (
      <button
        type="button"
        className={cn(
          "group flex h-11 cursor-pointer items-center gap-2.5 rounded-full border border-border bg-card p-1.5 pr-4 text-foreground shadow-xs transition-colors outline-none",
          "hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:border-primary data-[state=open]:bg-accent",
          className,
        )}
      >
        <UserAvatar
          src={user.avatarUrl}
          name={user.fullName ?? undefined}
          gender={user.gender}
          size="default"
          className="ring-border ring-1"
        />
        <div className="flex flex-col justify-center text-left">
          <span className="text-foreground max-w-[120px] truncate text-xs leading-tight font-bold">
            {user.fullName || "Tài khoản"}
          </span>
          <span className="text-primary-700 text-xxs leading-tight font-medium">
            {getRoleLabel(user.role)}
          </span>
        </div>
        <ChevronDown className="text-muted-foreground group-hover:text-foreground size-3.5 transition-transform duration-200 group-data-[state=open]:rotate-180" />
      </button>
    );
  }

  return (
    <button
      type="button"
      className={cn(
        "group flex h-10 cursor-pointer items-center gap-2.5 rounded-full border border-border/60 bg-background/50 p-1.5 pr-3.5 shadow-2xs transition-all outline-none",
        "hover:border-border hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-primary/40 data-[state=open]:border-border data-[state=open]:bg-muted/80",
        className,
      )}
    >
      <div className="ring-primary-500/20 relative flex size-7.5 shrink-0 items-center justify-center rounded-full shadow-2xs ring-2">
        <UserAvatar
          src={user.avatarUrl}
          name={user.fullName ?? undefined}
          gender={user.gender}
          size="default"
        />
      </div>
      <div className="hidden flex-col justify-center text-left md:flex">
        <span className="text-foreground text-xs leading-tight font-semibold">
          {user.fullName || "Admin"}
        </span>
        <span className="text-primary-700 text-xxs leading-tight font-medium">
          {getRoleLabel(user.role)}
        </span>
      </div>
      <ChevronDown className="text-muted-foreground group-hover:text-foreground size-3.5 transition-transform duration-200 group-data-[state=open]:rotate-180" />
    </button>
  );
}

export function UserDropdown({
  variant = "admin",
  align = "end",
  side,
  sideOffset = 8,
  className,
}: TUserDropdownProps) {
  const { data: user } = useAuthUser();
  const logoutMutation = useLogout();

  if (!user) {
    return null;
  }

  const resolvedSide = side ?? (variant === "sidebar" ? "right" : "bottom");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{renderTrigger(variant, user, className)}</DropdownMenuTrigger>

      <DropdownMenuContent
        align={align}
        side={resolvedSide}
        sideOffset={sideOffset}
        className="border-border bg-popover text-popover-foreground w-64 rounded-xl p-1.5 shadow-lg"
      >
        <DropdownMenuLabel className="p-2 font-normal">
          <div className="flex items-center gap-3">
            <div className="ring-primary-500/20 relative flex size-9 shrink-0 items-center justify-center rounded-full shadow-2xs ring-2">
              <UserAvatar
                src={user.avatarUrl}
                name={user.fullName ?? undefined}
                gender={user.gender}
                size="md"
              />
            </div>
            <div className="flex min-w-0 flex-1 flex-col space-y-0.5">
              <div className="flex items-center gap-1.5">
                <span className="text-foreground truncate text-sm font-semibold">
                  {user.fullName || "Người dùng"}
                </span>
                {renderRoleBadge(user.role)}
              </div>
              <span className="text-muted-foreground truncate text-xs">{user.email}</span>
            </div>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator className="my-1" />

        {user.role === "admin" && (
          <DropdownMenuItem asChild className="cursor-pointer gap-2.5 px-2.5 py-2 text-sm">
            <Link href="/admin" className="flex w-full items-center gap-2.5">
              <ShieldCheck className="text-muted-foreground size-4" />
              <span>Quản trị hệ thống</span>
            </Link>
          </DropdownMenuItem>
        )}

        {variant === "admin" && (
          <DropdownMenuItem asChild className="cursor-pointer gap-2.5 px-2.5 py-2 text-sm">
            <Link href="/" className="flex w-full items-center gap-2.5">
              <Home className="text-muted-foreground size-4" />
              <span>Về trang học tập</span>
            </Link>
          </DropdownMenuItem>
        )}

        <DropdownMenuItem asChild className="cursor-pointer gap-2.5 px-2.5 py-2 text-sm">
          <Link href="/profile" className="flex w-full items-center gap-2.5">
            <User className="text-muted-foreground size-4" />
            <span>Thông tin cá nhân</span>
          </Link>
        </DropdownMenuItem>

        {user.role === "student" && (
          <DropdownMenuItem asChild className="cursor-pointer gap-2.5 px-2.5 py-2 text-sm">
            <Link href="/progress" className="flex w-full items-center gap-2.5">
              <TrendingUp className="text-muted-foreground size-4" />
              <span>Tiến trình luyện đề</span>
            </Link>
          </DropdownMenuItem>
        )}

        {user.role !== "admin" && (
          <DropdownMenuItem asChild className="cursor-pointer gap-2.5 px-2.5 py-2 text-sm">
            <Link href="/schedule" className="flex w-full items-center gap-2.5">
              <CalendarDays className="text-muted-foreground size-4" />
              <span>Lịch học</span>
            </Link>
          </DropdownMenuItem>
        )}

        <DropdownMenuSeparator className="my-1" />

        <DropdownMenuItem
          onClick={() => logoutMutation.mutate()}
          disabled={logoutMutation.isPending}
          className="text-destructive focus:text-destructive flex cursor-pointer items-center gap-2.5 px-2.5 py-2 text-sm"
        >
          <LogOut className="size-4" />
          <span>{logoutMutation.isPending ? "Đang đăng xuất..." : "Đăng xuất"}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
