import { MainFooter, MainNavbar } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";
import Link from "next/link";

import { NotFoundGoBackButton } from "./not-found.client";

export default function NotFound() {
  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col">
      <MainNavbar />

      <main className="from-primary-100/70 via-primary-50/40 relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-gradient-to-b to-transparent px-4 pt-28 pb-20 text-center sm:px-6">
        <div
          aria-hidden="true"
          className="bg-primary-200/40 pointer-events-none absolute top-1/4 left-1/2 size-80 -translate-x-1/2 rounded-full blur-3xl"
        />
        <span className="text-primary relative text-8xl font-black tracking-tight sm:text-9xl">
          404
        </span>

        <h1 className="text-h2 text-primary-900 relative mt-4 font-extrabold tracking-tight">
          Không tìm thấy trang
        </h1>

        <p className="text-body-lg text-muted-foreground relative mt-2 max-w-md">
          Trang bạn đang tìm kiếm không tồn tại hoặc đã được chuyển sang địa chỉ khác.
        </p>

        <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button
            asChild
            size="lg"
            className="h-12 gap-2 rounded-full px-8 text-base font-semibold"
          >
            <Link href="/">
              <Home className="size-4" />
              <span>Về trang chủ</span>
            </Link>
          </Button>

          <NotFoundGoBackButton />
        </div>
      </main>

      <MainFooter />
    </div>
  );
}
