import { BrandLogo } from "@/components/brand";
import { SocialIcon } from "@/components/icons/social-icon";
import { Separator } from "@/components/ui/separator";
import { HolidayDecor } from "@/features/holiday/components/holiday-decor";
import { HOME_FOOTER_LINKS } from "@/features/home/constants/home.data";
import { SOCIAL_FIELDS } from "@/features/settings/constants/site-info.constants";
import { getSiteInfo } from "@/features/settings/server/get-site-info";
import { Mail } from "lucide-react";
import Link from "next/link";

function getCurrentYear(): number {
  return new Date().getFullYear();
}

export async function MainFooter() {
  const siteInfo = await getSiteInfo();
  const year = getCurrentYear();

  const socialLinks = SOCIAL_FIELDS.map((field) => ({
    name: field.name,
    label: field.label,
    href: siteInfo[field.name],
  })).filter((link) => link.href !== "");

  return (
    <footer className="relative overflow-hidden border-t border-neutral-200/80 bg-white text-neutral-900">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-30"
      >
        <svg
          className="text-primary-300 absolute -bottom-10 left-4 h-48 w-48"
          viewBox="0 0 100 100"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        >
          <polygon points="50,15 80,32 80,68 50,85 20,68 20,32" />
          <circle cx="50" cy="15" r="3" fill="currentColor" />
          <circle cx="80" cy="32" r="3" fill="currentColor" />
          <circle cx="80" cy="68" r="3" fill="currentColor" />
          <circle cx="50" cy="85" r="3" fill="currentColor" />
          <circle cx="20" cy="68" r="3" fill="currentColor" />
          <circle cx="20" cy="32" r="3" fill="currentColor" />
        </svg>
        <svg
          className="text-primary-200 absolute right-8 -bottom-12 h-56 w-56"
          viewBox="0 0 100 100"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
        >
          <circle cx="50" cy="50" r="28" strokeDasharray="3 3" />
          <circle cx="50" cy="22" r="3.5" fill="currentColor" />
          <circle cx="75" cy="65" r="3.5" fill="currentColor" />
          <circle cx="25" cy="65" r="3.5" fill="currentColor" />
        </svg>
      </div>

      <HolidayDecor slot="footer" />

      <div className="app-container relative z-10 pt-12 pb-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div data-holiday-panel className="max-w-md">
            <BrandLogo theme="light" showSlogan={siteInfo.slogan !== ""} slogan={siteInfo.slogan} />
          </div>

          <nav aria-label="Điều hướng chân trang" data-holiday-text="body">
            <ul className="flex flex-wrap gap-x-8 gap-y-1">
              {HOME_FOOTER_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-body-sm hover:text-primary-600 inline-flex min-h-11 items-center font-semibold text-neutral-700 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <Separator className="mt-8 bg-neutral-200" />

        <div
          data-holiday-text="body"
          className="flex flex-col-reverse items-center justify-between gap-4 pt-4 sm:flex-row"
        >
          <p className="text-caption text-neutral-500">
            © {year} {siteInfo.siteName}. Mọi quyền được bảo lưu.
          </p>

          {(socialLinks.length > 0 || siteInfo.contactEmail !== "") && (
            <div className="text-body-sm flex flex-wrap items-center justify-center gap-x-4 text-neutral-600">
              {siteInfo.contactEmail !== "" && (
                <a
                  href={`mailto:${siteInfo.contactEmail}`}
                  className="hover:text-primary-600 inline-flex min-h-11 items-center gap-2 font-medium transition-colors"
                >
                  <Mail className="size-4 shrink-0" aria-hidden="true" />
                  {siteInfo.contactEmail}
                </a>
              )}
              <div className="flex items-center gap-1">
                {socialLinks.map((link) => (
                  <a
                    key={link.name}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.label}
                    title={link.label}
                    className="hover:bg-primary-50 hover:text-primary-700 focus-visible:ring-ring flex size-11 items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none"
                  >
                    <SocialIcon name={link.name} className="size-5" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
