import { eq } from "drizzle-orm";

import { createModuleLogger } from "../config/logger";
import { closeProcessDatabase, db } from "./index";
import { articleCategories, articles, users } from "./schema";
import { SEED_ARTICLE_CATEGORIES, SEED_ARTICLES } from "./seed-articles.data";

const seedLogger = createModuleLogger("seed-articles");

export async function seedArticles(): Promise<void> {
  if (SEED_ARTICLES.length === 0 && SEED_ARTICLE_CATEGORIES.length === 0) {
    seedLogger.info("no articles to seed");

    return;
  }

  const categoryIdBySlug = new Map<string, string>();

  for (const category of SEED_ARTICLE_CATEGORIES) {
    const [row] = await db
      .insert(articleCategories)
      .values(category)
      .onConflictDoUpdate({
        target: articleCategories.slug,
        set: { name: category.name, description: category.description, updatedAt: new Date() },
      })
      .returning({ id: articleCategories.id });

    if (row) {
      categoryIdBySlug.set(category.slug, row.id);
    }
  }

  const [author] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.role, "admin"))
    .limit(1);

  for (const article of SEED_ARTICLES) {
    const { categorySlug, ...fields } = article;
    const values = {
      ...fields,
      categoryId: categorySlug ? (categoryIdBySlug.get(categorySlug) ?? null) : null,
      authorId: author?.id ?? null,
      publishedAt: article.status === "published" ? new Date() : null,
    };

    await db
      .insert(articles)
      .values(values)
      .onConflictDoUpdate({
        target: articles.slug,
        set: { ...values, updatedAt: new Date() },
      });
  }

  seedLogger.info(
    { categories: SEED_ARTICLE_CATEGORIES.length, articles: SEED_ARTICLES.length },
    "seeded articles",
  );
}

if ((import.meta as { main?: boolean }).main) {
  seedArticles()
    .catch((err) => {
      seedLogger.error({ err }, "seeding articles failed");
      process.exit(1);
    })
    .finally(async () => {
      await closeProcessDatabase();
    });
}
