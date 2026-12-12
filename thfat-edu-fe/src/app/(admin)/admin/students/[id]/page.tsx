import { StudentDetailContainer } from "@/features/students";

export const metadata = {
  title: "Chi tiết học sinh | ThFat Edu Admin",
  description: "Hồ sơ, tiến trình luyện đề và lịch sử làm bài của học sinh",
};

export default async function AdminStudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <StudentDetailContainer studentId={id} />;
}
