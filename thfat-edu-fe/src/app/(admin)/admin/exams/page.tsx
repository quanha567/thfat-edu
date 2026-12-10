import { AdminPage } from "@/components/layout/admin";
import { Button } from "@/components/ui/button";
import { ExamListTable } from "@/features/exams/components/exam-list-table";
import { Plus } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Đề thi | ThFat Edu Admin",
  description: "Danh sách và quản lý đề thi trong hệ thống",
};

export default function AdminExamsPage() {
  return (
    <AdminPage
      layout="fill"
      title="Đề thi"
      actions={
        <Button asChild size="sm" className="gap-1.5 text-xs font-semibold">
          <Link href="/admin/exams/create">
            <Plus className="size-3.5" />
            <span>Tạo đề thi mới</span>
          </Link>
        </Button>
      }
    >
      <ExamListTable />
    </AdminPage>
  );
}
