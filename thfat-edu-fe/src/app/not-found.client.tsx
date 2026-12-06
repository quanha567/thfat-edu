"use client";

import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export function NotFoundGoBackButton() {
  const router = useRouter();

  function handleGoBack() {
    router.back();
  }

  return (
    <Button
      variant="outline"
      size="lg"
      onClick={handleGoBack}
      className="h-12 gap-2 rounded-full px-8 text-base font-semibold"
    >
      <ArrowLeft className="size-4" />
      <span>Quay lại trang trước</span>
    </Button>
  );
}
