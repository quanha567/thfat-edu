import Image from "next/image";
import Link from "next/link";

import { DEFAULT_ARTICLE_THUMBNAIL } from "../constants";
import type { TArticleItem } from "../types/article.types";
import { formatArticleDate, formatViewCount } from "../utils/format-article";

export type TArticleRelatedItemProps = {
  article: TArticleItem;
};

export function ArticleRelatedItem({ article }: TArticleRelatedItemProps) {
  return (
    <Link
      href={`/articles/${article.slug}`}
      className="group border-border/80 bg-card flex h-full gap-3 rounded-2xl border p-3 shadow-xs transition-shadow hover:shadow-md"
    >
      <div className="bg-muted relative aspect-4/3 w-28 shrink-0 self-start overflow-hidden rounded-xl">
        <Image
          src={article.thumbnailUrl || DEFAULT_ARTICLE_THUMBNAIL}
          alt=""
          fill
          sizes="112px"
          className="object-cover"
        />
      </div>

      <div className="min-w-0 space-y-1.5">
        <h3 className="text-foreground group-hover:text-primary-600 line-clamp-3 text-sm leading-snug font-bold transition-colors">
          {article.title}
        </h3>

        <p className="text-muted-foreground text-xs">
          {formatArticleDate(article)} · {formatViewCount(article.viewCount)}
        </p>
      </div>
    </Link>
  );
}
