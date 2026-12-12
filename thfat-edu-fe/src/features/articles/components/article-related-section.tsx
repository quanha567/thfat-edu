"use client";

import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { useArticles } from "../hooks/use-articles";
import { ArticleRelatedItem } from "./article-related-item";

const RELATED_COUNT = 3;

export type TArticleRelatedSectionProps = {
  currentId: string;
  categoryId: string | null;
};

export function ArticleRelatedSection({ currentId, categoryId }: TArticleRelatedSectionProps) {
  const { data } = useArticles({
    query: { limit: RELATED_COUNT + 1, categoryId: categoryId ?? undefined },
    isAdmin: false,
  });

  const related = (data?.items ?? [])
    .filter((article) => article.id !== currentId)
    .slice(0, RELATED_COUNT);

  if (related.length === 0) return null;

  return (
    <aside
      aria-labelledby="related-articles-title"
      className="border-border w-full space-y-4 border-t pt-8 lg:sticky lg:top-24 lg:w-80 lg:shrink-0 lg:border-t-0 lg:pt-0 xl:w-96"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="related-articles-title"
          className="text-foreground text-xl font-bold tracking-tight"
        >
          Bài viết khác
        </h2>
        <Button asChild variant="ghost" size="sm" className="min-h-11 gap-1.5">
          <Link href="/articles">
            Xem tất cả
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>

      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
        {related.map((article) => (
          <li key={article.id}>
            <ArticleRelatedItem article={article} />
          </li>
        ))}
      </ul>
    </aside>
  );
}
