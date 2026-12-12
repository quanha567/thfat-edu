import { UserAvatar } from "@/components/user-avatar";
import { UserStatusBadge } from "@/features/users/components/user-status-badge";
import { type TUser } from "@/features/users/types";

import { StudentActions } from "./student-actions";

function formatDateOfBirth(value: string | null | undefined): string | null {
  if (!value) return null;

  const [year, month, day] = value.slice(0, 10).split("-");

  return `${day}/${month}/${year}`;
}

export function StudentProfileCard({ student }: { student: TUser }) {
  const profile = student.studentProfile;
  const currentClass = student.currentClass;
  const fields = [
    { label: "Mã học sinh", value: profile?.studentCode },
    {
      label: "Lớp",
      value: currentClass ? `${currentClass.code} (${currentClass.academicYear})` : "Chưa xếp lớp",
    },
    { label: "Trường", value: profile?.schoolName },
    { label: "Ngày sinh", value: formatDateOfBirth(profile?.dateOfBirth) },
    { label: "SĐT phụ huynh", value: profile?.parentPhone },
    { label: "Email", value: student.email },
  ];

  return (
    <section
      aria-label="Hồ sơ học sinh"
      className="border-border bg-card space-y-4 rounded-xl border p-4 md:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <UserAvatar
            src={student.avatarUrl}
            name={student.fullName}
            gender={student.gender}
            size="md"
          />
          <UserStatusBadge isActive={student.isActive} deletedAt={student.deletedAt} />
        </div>
        <StudentActions student={student} />
      </div>

      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {fields.map((field) => (
          <div key={field.label} className="min-w-0">
            <dt className="text-muted-foreground text-xs">{field.label}</dt>
            <dd className="text-foreground text-sm font-medium break-words">
              {field.value || "—"}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
