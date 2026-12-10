import { AdminPage } from "@/components/layout/admin";
import { Spinner } from "@/components/ui/spinner";
import { Suspense } from "react";

import { AdminEditArticleClient } from "./edit-client";

export const metadata = {
  title: "Chỉnh sửa bài viết | ThFat Edu Admin",
  description: "Cập nhật nội dung và trạng thái bài viết",
};

export type TAdminEditArticlePageProps = {
  params: Promise<{ id: string }>;
};

async function ArticleEditLoader({ params }: TAdminEditArticlePageProps) {
  const { id } = await params;

  return <AdminEditArticleClient id={id} />;
}

export default function AdminEditArticlePage({ params }: TAdminEditArticlePageProps) {
  return (
    <AdminPage title="Chỉnh sửa bài viết">
      <Suspense
        fallback={
          <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
            <Spinner className="text-primary h-8 w-8" />
            <p className="text-muted-foreground text-sm font-medium">Đang tải bài viết...</p>
          </div>
        }
      >
        <ArticleEditLoader params={params} />
      </Suspense>
    </AdminPage>
  );
}
