import { type InferInsertModel, type InferSelectModel, relations } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

import {
  createdAtColumn,
  enumCheck,
  enumType,
  timestampColumn,
  updatedAtColumn,
  uuidColumn,
  uuidPrimaryKey,
} from "../columns";
import { users } from "./users";

export const articleStatusEnum = enumType("article_status", ["draft", "published", "archived"]);
export type TArticleStatus = (typeof articleStatusEnum.enumValues)[number];

export const articleCategories = sqliteTable("article_categories", {
  id: uuidPrimaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  createdAt: createdAtColumn(),
  updatedAt: updatedAtColumn(),
});

export const articleCategoriesRelations = relations(articleCategories, ({ many }) => ({
  articles: many(articles),
}));

export const articles = sqliteTable(
  "articles",
  {
    id: uuidPrimaryKey(),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    excerpt: text("excerpt"),
    thumbnailUrl: text("thumbnail_url"),
    content: text("content").notNull(),
    status: articleStatusEnum("status").default("draft").notNull(),
    categoryId: uuidColumn("category_id").references(() => articleCategories.id, {
      onDelete: "set null",
    }),
    authorId: uuidColumn("author_id").references(() => users.id, { onDelete: "set null" }),
    publishedAt: timestampColumn("published_at"),
    viewCount: integer("view_count").default(0).notNull(),
    createdAt: createdAtColumn(),
    updatedAt: updatedAtColumn(),
  },
  (table) => [
    enumCheck({
      name: "ck_articles_status",
      column: table.status,
      values: articleStatusEnum.enumValues,
    }),
  ],
);

export const articlesRelations = relations(articles, ({ one }) => ({
  category: one(articleCategories, {
    fields: [articles.categoryId],
    references: [articleCategories.id],
  }),
  author: one(users, {
    fields: [articles.authorId],
    references: [users.id],
  }),
}));

export type TArticleCategory = InferSelectModel<typeof articleCategories>;
export type TNewArticleCategory = InferInsertModel<typeof articleCategories>;
export type TArticle = InferSelectModel<typeof articles>;
export type TNewArticle = InferInsertModel<typeof articles>;
