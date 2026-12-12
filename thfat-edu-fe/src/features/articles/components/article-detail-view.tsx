import { UserAvatar } from "@/components/user-avatar";
import { ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { DEFAULT_ARTICLE_THUMBNAIL } from "../constants";
import type { TArticleDetail } from "../types/article.types";
import { formatArticleDate, formatViewCount } from "../utils/format-article";
import { ArticleMarkdownRenderer } from "./article-markdown-renderer";
import { ArticleRelatedSection } from "./article-related-section";

export type TArticleDetailViewProps = {
  article: TArticleDetail;
};

export function ArticleDetailView({ article }: TArticleDetailViewProps) {
  return (
    <div className="flex flex-col gap-12 pb-8 lg:flex-row lg:items-start lg:justify-center lg:gap-10 xl:gap-16">
      <article className="w-full max-w-208 min-w-0 space-y-8 max-lg:mx-auto lg:flex-1">
        <header className="space-y-6">
          <nav
            aria-label="Breadcrumb"
            className="text-muted-foreground flex items-center gap-1.5 text-sm"
          >
            <Link href="/articles" className="hover:text-foreground transition-colors">
              Bài viết
            </Link>
            {article.category && (
              <>
                <ChevronRight className="size-3.5" />
                <Link
                  href={`/articles?category=${article.category.slug}`}
                  className="hover:text-foreground transition-colors"
                >
                  {article.category.name}
                </Link>
              </>
            )}
          </nav>

          <h1 className="text-foreground text-3xl leading-tight font-black tracking-tight sm:text-4xl lg:text-5xl">
            {article.title}
          </h1>

          {article.excerpt && (
            <p className="text-muted-foreground text-lg leading-relaxed">{article.excerpt}</p>
          )}

          <div className="flex items-center gap-3">
            <UserAvatar
              src={article.author?.avatarUrl}
              name={article.author?.fullName}
              size="md"
              className="border-border size-10 border"
            />
            <div className="text-sm">
              <p className="text-foreground font-semibold">
                {article.author?.fullName ?? "ThFat Edu"}
              </p>
              <p className="text-muted-foreground">
                {formatArticleDate(article, "long")} · {formatViewCount(article.viewCount)}
              </p>
            </div>
          </div>
        </header>

        <div className="bg-muted relative aspect-video w-full overflow-hidden rounded-3xl">
          <Image
            src={article.thumbnailUrl || DEFAULT_ARTICLE_THUMBNAIL}
            alt={article.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 832px"
            className="object-cover"
          />
        </div>

        <ArticleMarkdownRenderer content={article.content} className="text-foreground/90 text-lg" />
      </article>

      <ArticleRelatedSection currentId={article.id} categoryId={article.categoryId} />
    </div>
  );
}
