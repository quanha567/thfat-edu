import { UserAvatar, type TUserGender } from "@/components/user-avatar";
import { cn } from "cn";
import { type ReactNode } from "react";

export type TClassPersonRowProps = {
  name: string;
  avatarUrl?: string | null;
  gender?: TUserGender | null;
  subtitle?: string;
  /** Nút hành động hiển thị bên phải. */
  actions?: ReactNode;
  className?: string;
};

/** Một dòng người (học sinh / giáo viên) kèm avatar. */
export function ClassPersonRow({
  name,
  avatarUrl,
  gender,
  subtitle,
  actions,
  className,
}: TClassPersonRowProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg border px-3 py-2 transition-colors hover:bg-muted/50",
        className,
      )}
    >
      <UserAvatar src={avatarUrl} name={name} gender={gender} size="md" />
      <div className="min-w-0 flex-1">
        <div className="text-foreground truncate text-sm font-medium">{name}</div>
        {subtitle && <div className="text-muted-foreground truncate text-xs">{subtitle}</div>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
    </div>
  );
}

export type TClassPanelEmptyProps = {
  message: string;
};

export function ClassPanelEmpty({ message }: TClassPanelEmptyProps) {
  return (
    <div className="text-muted-foreground rounded-lg border border-dashed px-4 py-8 text-center text-sm">
      {message}
    </div>
  );
}
