import { CertificateVerifyView } from "@/features/exams/components/certificate-verify-view";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Xác thực phiếu điểm",
  robots: { index: false, follow: false },
};

export type TVerifyPageProps = {
  params: Promise<{ attemptId: string }>;
};

export default async function VerifyPage({ params }: TVerifyPageProps) {
  const { attemptId } = await params;

  return (
    <main className="bg-muted flex min-h-dvh items-center justify-center px-4 py-8">
      <CertificateVerifyView attemptId={attemptId} />
    </main>
  );
}
