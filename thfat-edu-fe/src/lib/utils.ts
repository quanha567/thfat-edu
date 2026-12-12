import type { ClassValue } from "clsx";
import { createCn } from "cn/config";

// Project type classes (globals.css). Unregistered, they are read as text colours
// and silently drop classes such as `text-primary-foreground`.
const FONT_SIZE_NAMES = [
  "hero",
  "display",
  "h1",
  "h2",
  "h3",
  "body-lg",
  "body",
  "body-sm",
  "label",
  "caption",
  "xxs",
];

const mergeClassNames = createCn({
  extend: { classGroups: { "font-size": [{ text: FONT_SIZE_NAMES }] } },
});

export function cn(...inputs: ClassValue[]): string {
  return mergeClassNames(...inputs);
}
