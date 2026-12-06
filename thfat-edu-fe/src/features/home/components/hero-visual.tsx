import Image from "next/image";

/**
 * Hình hero 3D (docs/design/homepage-image-prompts.md). Ảnh WebP có nền trong suốt nên đặt thẳng
 * lên nền hero. Trang trí thuần túy nên `alt=""`.
 */
export function HeroVisual() {
  return (
    <div className="mx-auto w-full max-w-[680px]">
      <Image
        src="/images/home/hero-flask-clear.webp"
        alt=""
        width={1200}
        height={896}
        priority
        sizes="(min-width: 1024px) 680px, 0px"
        className="animate-float-hero h-auto w-full"
      />
    </div>
  );
}
