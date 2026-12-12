"use client";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import Link from "next/link";

import { useCertificate } from "../hooks/use-certificate";
import { CertificateStat } from "./exam-certificate-stat";

export type TCertificateVerifyViewProps = {
  attemptId: string;
};

export function CertificateVerifyView({ attemptId }: TCertificateVerifyViewProps) {
  const { data, isLoading, error } = useCertificate(attemptId);

  if (isLoading) {
    return <Spinner className="text-primary-600 h-8 w-8" />;
  }

  if (!data) {
    return (
      <div className="flex max-w-md flex-col items-center gap-3 text-center">
        <ShieldAlert className="text-error-600 h-10 w-10" aria-hidden="true" />
        <h1 className="text-h3 text-foreground">Không xác thực được phiếu điểm</h1>
        <p className="text-muted-foreground text-sm">{error?.message}</p>
      </div>
    );
  }

  return (
    <div className="border-primary-200 bg-card flex w-full max-w-md flex-col items-center gap-5 rounded-2xl border p-6 text-center shadow-lg">
      <ShieldCheck className="text-primary-700 h-10 w-10" aria-hidden="true" />
      <div>
        <h1 className="text-h3 text-primary-900">Phiếu điểm hợp lệ</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Dữ liệu lấy trực tiếp từ hệ thống ThFat Edu.
        </p>
      </div>

      <p className="text-primary-900 text-4xl font-black">
        {data.score}
        <span className="text-muted-foreground text-xl font-semibold"> / {data.totalPoints}</span>
      </p>

      <CertificateStat label="Mã xác thực" value={data.certCode} mono />
      <CertificateStat label="Thí sinh" value={data.studentName} />
      <CertificateStat label="Đề thi" value={data.quizTitle} />
      <CertificateStat
        label="Nộp bài lúc"
        value={new Date(data.submittedAt).toLocaleString("vi-VN")}
      />

      <Button asChild variant="outline">
        <Link href={`/exams/${data.quizId}/result`}>Xem kết quả của tôi</Link>
      </Button>
    </div>
  );
}
