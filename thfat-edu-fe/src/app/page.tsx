import { MainFooter, MainNavbar } from "@/components/layout";
import { JsonLd } from "@/components/seo/json-ld";
import { siteConfig } from "@/config/site.config";
import {
  ArticlesPreviewSection,
  CtaSection,
  ExamPreviewSection,
  FaqSection,
  HeroSection,
  HowItWorksSection,
  LeaderboardPreviewSection,
  MethodSection,
} from "@/features/home/components";

const homeSchemas = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "EducationalOrganization",
      name: siteConfig.name,
      url: siteConfig.url,
      logo: `${siteConfig.url}/brand/logo-full.png`,
      description: siteConfig.description,
    },
    {
      "@type": "WebSite",
      name: siteConfig.name,
      url: siteConfig.url,
      potentialAction: {
        "@type": "SearchAction",
        target: `${siteConfig.url}/articles?search={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default function HomePage() {
  return (
    <div className="bg-background text-foreground selection:bg-primary-600 flex min-h-screen flex-col selection:text-white">
      <JsonLd data={homeSchemas} />

      <a
        href="#main-content"
        className="bg-background text-primary focus:ring-ring sr-only z-[60] rounded-md px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:ring-2"
      >
        Bỏ qua tới nội dung
      </a>

      <MainNavbar />

      <main
        id="main-content"
        className="from-background via-primary-50/70 to-background flex-1 bg-gradient-to-b"
      >
        <HeroSection />
        <ExamPreviewSection />
        <HowItWorksSection />
        <LeaderboardPreviewSection />
        <MethodSection />
        <ArticlesPreviewSection />
        <FaqSection />
        <CtaSection />
      </main>

      <MainFooter />
    </div>
  );
}
