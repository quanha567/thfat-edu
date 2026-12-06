"use client";

import { TextReveal } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArticleCard, useArticles } from "@/features/articles";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export function ArticlesPreviewSection() {
  const { data, isLoading } = useArticles({
    query: { page: 1, limit: 3 },
    isAdmin: false,
  });

  const articles = data?.items ?? [];

  if (!isLoading && articles.length === 0) {
    return null;
  }

  return (
    <section id="articles" className="scroll-mt-20 py-12 md:py-16">
      <div className="app-container">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <TextReveal
              as="h2"
              whileInView
              stagger={0.07}
              text="Bài viết Hóa học mới nhất"
              className="text-h2 text-foreground font-extrabold tracking-tight"
            />
          </div>

          <Button
            asChild
            variant="outline"
            className="min-h-11 gap-1.5 self-start rounded-full font-semibold sm:self-auto"
          >
            <Link href="/articles">
              Xem tất cả bài viết
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {["preview-skel-1", "preview-skel-2", "preview-skel-3"].map((key) => (
              <div key={key} className="border-border space-y-3 rounded-xl border p-4">
                <Skeleton className="aspect-video w-full rounded-lg" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
