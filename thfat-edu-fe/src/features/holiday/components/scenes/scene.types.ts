import { type ComponentType } from "react";

/** `hero`: trang chủ; `page`: đầu trang thấp; `flat`: trang đã có đường lượn riêng. */
export type TSceneVariant = "hero" | "page" | "flat";

export type TScene = ComponentType<{ variant: TSceneVariant }>;
