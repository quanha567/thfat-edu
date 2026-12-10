import { AdminPage } from "@/components/layout/admin";
import { ArticleForm } from "@/features/articles";

export const metadata = {
  title: "Tạo bài viết mới | ThFat Edu Admin",
  description: "Soạn thảo bài viết mới bằng trình soạn thảo Tiptap",
};

export default function AdminCreateArticlePage() {
  return (
    <AdminPage title="Tạo bài viết mới">
      <ArticleForm />
    </AdminPage>
  );
}
