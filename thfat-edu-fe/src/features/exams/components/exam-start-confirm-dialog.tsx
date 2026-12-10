"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { type WithChildren } from "@thfat-edu/shared";
import { useRouter } from "next/navigation";

export type TExamStartConfirmDialogProps = WithChildren<{
  examTitle: string;
  durationMinutes: number;
  href: string;
  triggerClassName?: string;
}>;

export function ExamStartConfirmDialog({
  examTitle,
  durationMinutes,
  href,
  triggerClassName,
  children,
}: TExamStartConfirmDialogProps) {
  const router = useRouter();

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button type="button" size="lg" className={triggerClassName}>
          {children}
        </Button>
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Bắt đầu làm bài?</AlertDialogTitle>
          <AlertDialogDescription>
            Bạn sắp làm &quot;{examTitle}&quot;. Đồng hồ {durationMinutes} phút sẽ bắt đầu chạy ngay
            và không thể tạm dừng.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Để sau</AlertDialogCancel>
          <AlertDialogAction onClick={() => router.push(href)}>Bắt đầu làm bài</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
