import { type WithChildren } from "@thfat-edu/shared";

import { type TSceneVariant } from "../scenes/scene.types";

type TDateMarkProps = Partial<WithChildren> & {
  variant: TSceneVariant;
  title: string;
  caption: string;
};

/** Chữ lớn gọi tên ngày; trang đã có nội dung ở góc phải (`flat`) thì không hiện. */
export function DateMark({ variant, title, caption, children }: TDateMarkProps) {
  if (variant === "flat") return null;

  const place = variant === "hero" ? "top-28 left-[46%]" : "top-20 right-[8%]";

  return (
    <div className={`absolute hidden flex-col items-center gap-1 lg:flex ${place}`}>
      {variant === "hero" && children}
      <p className="text-holiday-gold text-6xl font-black tracking-tight drop-shadow-md">{title}</p>
      <p className="text-holiday-cream text-sm font-bold tracking-widest uppercase">{caption}</p>
    </div>
  );
}
