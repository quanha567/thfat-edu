import { describe, expect, it } from "vitest";

import { toArticleMarkdown, toPlainExcerpt } from "./to-article-markdown";

describe("toArticleMarkdown", () => {
  it("keeps Markdown content unchanged", () => {
    const markdown = "## Tiêu đề\n\n- Ý một";

    expect(toArticleMarkdown(markdown)).toBe(markdown);
  });

  it("converts editor HTML, including Markdown typed inside paragraphs", () => {
    const html =
      "<p>## 1. Lỗi thường gặp</p><p><strong>Cách khắc phục:</strong></p><p>- Hiểu bản chất</p>";

    expect(toArticleMarkdown(html)).toBe(
      "## 1. Lỗi thường gặp\n\n**Cách khắc phục:**\n\n- Hiểu bản chất",
    );
  });

  it("converts real HTML headings and lists", () => {
    const html = "<h2>Mục</h2><ul><li><p>Một</p></li></ul>";

    expect(toArticleMarkdown(html)).toMatch(/^## Mục\n\n-\s+Một$/);
  });

  it("does not escape chemistry formulas", () => {
    const html = "<p>$\\ce{H_2SO_4}$</p>";

    expect(toArticleMarkdown(html)).toBe("$\\ce{H_2SO_4}$");
  });
});

describe("toPlainExcerpt", () => {
  it("strips HTML tags and Markdown symbols", () => {
    expect(toPlainExcerpt("<p>## Mở bài</p><p><strong>Nội dung</strong></p>")).toBe(
      "Mở bài Nội dung",
    );
  });
});
