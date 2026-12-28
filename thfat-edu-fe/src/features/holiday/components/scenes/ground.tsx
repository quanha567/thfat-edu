import { type WithChildren } from "@thfat-edu/shared";

import { type TSceneVariant } from "./scene.types";

/** Dải đất ở đáy cảnh, viewBox 1440 × 200; giữ tỉ lệ và cắt hai bên trên màn hẹp. */
export function Ground({ variant, children }: WithChildren<{ variant: TSceneVariant }>) {
  if (variant === "flat") return null;

  return (
    <svg
      viewBox="0 0 1440 200"
      preserveAspectRatio="xMidYMax slice"
      className={`absolute inset-x-0 -bottom-px w-full ${variant === "hero" ? "h-20 md:h-44" : "h-14 md:h-24"}`}
    >
      {children}
    </svg>
  );
}
