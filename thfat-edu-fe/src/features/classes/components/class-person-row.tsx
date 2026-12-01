import { cn } from "cn";
import { type ReactNode } from "react";

export type TClassPersonRowProps = {
  name: string;
  subtitle?: string;
  /** Nút hành động hiển thị bên phải. */
  actions?: ReactNode;
  className?: string;
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const last = parts.at(-1)?.[0] ?? "";
  const first = parts.length > 1 ? (parts[0]?.[0] ?? "") : "";

  return (first + last).toUpperCase();
}

/** Một dòng người (học sinh / giáo viên) có avatar chữ cái đầu. */
export function ClassPersonRow({ name, subtitle, actions, className }: TClassPersonRowProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg border px-3 py-2 transition-colors hover:bg-muted/50",
        className,
      )}
    >
      <div
        aria-hidden
        className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
      >
        {getInitials(name)}
      </div>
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
