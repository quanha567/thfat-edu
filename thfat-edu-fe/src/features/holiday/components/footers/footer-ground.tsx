import { type WithChildren } from "@thfat-edu/shared";

/** Dải cảnh ở đáy footer, viewBox 1440 × 120. */
export function FooterGround({ children }: WithChildren) {
  return (
    <svg
      viewBox="0 0 1440 120"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-x-0 bottom-0 h-16 w-full md:h-24"
    >
      {children}
    </svg>
  );
}
