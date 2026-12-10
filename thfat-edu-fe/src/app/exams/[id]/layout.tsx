import { ContentProtection } from "@/components/content-protection";
import type { ReactNode } from "react";

export default function ExamLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <ContentProtection />
      {children}
    </>
  );
}
