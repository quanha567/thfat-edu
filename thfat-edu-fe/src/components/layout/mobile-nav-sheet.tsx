"use client";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { UserAvatar } from "@/components/user-avatar";
import { useAuthUser } from "@/features/auth/hooks/use-auth-user";
import { useLogout } from "@/features/auth/hooks/use-logout";
import { HOME_NAV_LINKS } from "@/features/home/constants/home.data";
import { LogOut, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useImperativeHandle, useState, type Ref } from "react";

export type TMobileNavHandle = {
  open: () => void;
  close: () => void;
  toggle: () => void;
  isOpen: () => boolean;
};

type TMobileNavSheetProps = {
  ref?: Ref<TMobileNavHandle>;
};

const ITEM_CLASS =
  "focus-visible:ring-ring flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none";

export function MobileNavSheet({ ref }: TMobileNavSheetProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { data: user } = useAuthUser();
  const logoutMutation = useLogout();
  const links = HOME_NAV_LINKS.filter((item) => !item.requiresAuth || user);

  useImperativeHandle(ref, () => ({
    open: () => setOpen(true),
    close: () => setOpen(false),
    toggle: () => setOpen((prev) => !prev),
    isOpen: () => open,
  }));

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="right" className="bg-background flex w-72 flex-col justify-between p-6">
        <div>
          <SheetHeader className="mb-6 p-0 text-left">
            <SheetTitle className="text-h3 text-foreground font-bold">ThFat Edu</SheetTitle>
          </SheetHeader>

          {user && (
            <div className="border-border bg-card mb-6 rounded-xl border p-3">
              <div className="flex items-center gap-3">
                <UserAvatar
                  src={user.avatarUrl}
                  name={user.fullName ?? undefined}
                  gender={user.gender}
                  size="md"
                />
                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="text-foreground truncate text-sm font-semibold">
                    {user.fullName || "Học viên"}
                  </p>
                  <p className="text-muted-foreground truncate text-xs">{user.email}</p>
                </div>
              </div>
            </div>
          )}

          <nav aria-label="Điều hướng chính" className="flex flex-col gap-1">
            {links.map((item) => {
              const isActive =
                item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={`${ITEM_CLASS} ${
                    isActive
                      ? "bg-accent text-primary font-semibold"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            {user?.role === "admin" && (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className={`${ITEM_CLASS} text-muted-foreground hover:bg-muted hover:text-foreground`}
              >
                <ShieldCheck className="size-4" aria-hidden="true" />
                <span>Quản trị hệ thống</span>
              </Link>
            )}
          </nav>
        </div>

        <div>
          <Separator className="my-4" />

          {user ? (
            <Button
              variant="outline"
              disabled={logoutMutation.isPending}
              onClick={() => {
                logoutMutation.mutate();
                setOpen(false);
              }}
              className="text-destructive flex min-h-11 w-full items-center justify-center gap-2"
            >
              <LogOut className="size-4" aria-hidden="true" />
              <span>Đăng xuất</span>
            </Button>
          ) : (
            <Button asChild className="min-h-11 w-full">
              <Link href="/login" onClick={() => setOpen(false)}>
                Đăng nhập
              </Link>
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
