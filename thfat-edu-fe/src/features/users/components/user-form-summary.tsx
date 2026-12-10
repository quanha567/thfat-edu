import { UserAvatar } from "@/components/user-avatar";

import { type TUser } from "../types";
import { UserRoleBadge } from "./user-role-badge";
import { UserStatusBadge } from "./user-status-badge";

export type TUserFormSummaryProps = {
  user: TUser;
};

/** Tóm tắt người đang được sửa: ảnh, tên, mã học sinh và trạng thái hiện tại. */
export function UserFormSummary({ user }: TUserFormSummaryProps) {
  const studentCode = user.studentProfile?.studentCode;

  return (
    <div className="flex items-center gap-3 border-b pb-4">
      <UserAvatar src={user.avatarUrl} name={user.fullName} gender={user.gender} size="md" />
      <div className="min-w-0 flex-1">
        <div className="text-foreground truncate text-sm font-semibold">{user.fullName}</div>
        <div className="text-muted-foreground truncate text-xs">{user.email}</div>
        {studentCode && (
          <div className="text-foreground mt-0.5 font-mono text-xs tracking-wide">
            {studentCode}
          </div>
        )}
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <UserRoleBadge role={user.role} />
        <UserStatusBadge isActive={user.isActive} deletedAt={user.deletedAt} />
      </div>
    </div>
  );
}
