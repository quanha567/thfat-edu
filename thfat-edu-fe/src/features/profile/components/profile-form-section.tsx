import { type WithChildren } from "@thfat-edu/shared";

export type TProfileFormSectionProps = WithChildren<{
  title: string;
}>;

/** Một mục của form hồ sơ: tiêu đề nhỏ kèm đường kẻ, nội dung xếp lưới hai cột. */
export function ProfileFormSection({ title, children }: TProfileFormSectionProps) {
  return (
    <section className="space-y-4">
      <div className="flex items-center gap-3">
        <h4 className="text-muted-foreground text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
          {title}
        </h4>
        <div className="bg-border h-px flex-1" />
      </div>
      <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}
