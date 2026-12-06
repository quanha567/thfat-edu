import { SocialIcon } from "@/components/icons/social-icon";
import { TextReveal } from "@/components/motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HOME_FAQ } from "@/features/home/constants/home.data";
import { SOCIAL_FIELDS } from "@/features/settings/constants/site-info.constants";
import { getSiteInfo } from "@/features/settings/server/get-site-info";
import { Mail, MessageCircleQuestion } from "lucide-react";

import { FlowingLines, GlassBubble } from "./home-decor";

export async function FaqSection() {
  const siteInfo = await getSiteInfo();
  const socialLinks = SOCIAL_FIELDS.map((field) => ({
    name: field.name,
    label: field.label,
    href: siteInfo[field.name],
  })).filter((link) => link.href !== "");

  return (
    <section id="faq" className="scroll-mt-20 py-12 md:py-20">
      <div className="app-container grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="from-primary-600 via-primary-700 to-primary-900 relative flex flex-col gap-6 overflow-hidden rounded-3xl bg-gradient-to-br p-7 text-white lg:sticky lg:top-28 lg:col-span-4 lg:self-start lg:p-8">
          <FlowingLines className="absolute inset-x-0 bottom-0 h-2/3 w-full text-white/15" />
          <GlassBubble className="top-6 right-8 size-7" />

          <span
            aria-hidden="true"
            className="relative inline-flex size-12 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25"
          >
            <MessageCircleQuestion className="size-6" />
          </span>

          <TextReveal
            as="h2"
            whileInView
            stagger={0.07}
            text="Câu hỏi thường gặp"
            className="text-h2 relative font-extrabold tracking-tight text-balance"
          />

          <div className="relative space-y-3">
            <p className="text-body text-primary-100">Chưa thấy câu trả lời bạn cần?</p>

            {siteInfo.contactEmail !== "" && (
              <a
                href={`mailto:${siteInfo.contactEmail}`}
                className="text-primary-800 focus-visible:ring-ring inline-flex min-h-11 max-w-full items-center gap-2 truncate rounded-full bg-white px-5 text-sm font-semibold shadow-md transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:outline-none"
              >
                <Mail className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{siteInfo.contactEmail}</span>
              </a>
            )}

            {socialLinks.length > 0 && (
              <div className="flex items-center gap-1">
                {socialLinks.map((link) => (
                  <a
                    key={link.name}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.label}
                    title={link.label}
                    className="focus-visible:ring-ring flex size-11 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:outline-none"
                  >
                    <SocialIcon name={link.name} className="size-5" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <Accordion type="single" collapsible className="space-y-3 lg:col-span-8">
          {HOME_FAQ.map((item) => (
            <AccordionItem
              key={item.id}
              value={item.id}
              className="border-border bg-card data-[state=open]:border-primary-300 rounded-2xl border px-5 shadow-[var(--elevation-1)] transition-shadow last:border-b data-[state=open]:shadow-[var(--elevation-2)] sm:px-6"
            >
              <AccordionTrigger className="[&>svg]:bg-primary-50 [&>svg]:text-primary-700 [&[data-state=open]>svg]:bg-primary min-h-14 items-center py-4 text-base font-semibold hover:no-underline sm:text-lg [&>svg]:size-8 [&>svg]:translate-y-0 [&>svg]:rounded-full [&>svg]:p-2 [&[data-state=open]>svg]:text-white">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="text-body text-muted-foreground max-w-2xl pb-5">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
