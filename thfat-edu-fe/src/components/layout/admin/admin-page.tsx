import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

import { AdminPageHeader, type TAdminPageHeaderProps } from "./admin-page-header";

export type TAdminPageProps = TAdminPageHeaderProps & {
  children: ReactNode;
  /** `fill`: nội dung chiếm hết chiều cao còn lại (bảng cuộn trong card). `flow`: cuộn theo trang. */
  layout?: "fill" | "flow";
  /** Giới hạn chiều rộng cho trang đọc nhiều chữ như form hay cấu hình. */
  maxWidth?: "full" | "narrow";
};

export function AdminPage({
  children,
  layout = "flow",
  maxWidth = "full",
  ...headerProps
}: TAdminPageProps) {
  return (
    <div
      className={cn(
        "flex flex-1 flex-col gap-4 p-4 md:p-6 lg:px-8 lg:py-6",
        layout === "fill" && "h-full min-h-0 overflow-hidden",
        maxWidth === "narrow" && "mx-auto w-full max-w-4xl",
      )}
    >
      <AdminPageHeader {...headerProps} />
      <div className={cn("flex flex-1 flex-col", layout === "fill" && "min-h-0")}>{children}</div>
    </div>
  );
}
