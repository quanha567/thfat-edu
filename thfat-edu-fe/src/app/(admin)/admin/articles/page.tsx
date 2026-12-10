import { AdminPage } from "@/components/layout/admin";
import { Button } from "@/components/ui/button";
import { ArticleListTable } from "@/features/articles";
import { FilePlus2 } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Quản lý bài viết | ThFat Edu Admin",
  description: "Danh sách và quản lý bài viết, tin tức, cẩm nang học tập",
};

export default function AdminArticlesPage() {
  return (
    <AdminPage
      layout="fill"
      title="Bài viết"
      actions={
        <Button asChild size="sm" className="gap-1.5 text-xs font-semibold">
          <Link href="/admin/articles/create">
            <FilePlus2 className="size-3.5" />
            <span>Viết bài mới</span>
          </Link>
        </Button>
      }
    >
      <ArticleListTable />
    </AdminPage>
  );
}
