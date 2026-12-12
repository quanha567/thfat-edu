import MarkdownIt from "markdown-it";

import { HTML_CONTENT_PATTERN, toArticleMarkdown } from "./to-article-markdown";

/** Markdown left as literal text inside paragraphs, e.g. pasted into the editor. */
const LITERAL_MARKDOWN_PATTERN = /<p>(#{1,6} |[-*] |&gt; )|\*\*[^<*]+\*\*/;

const MATH_PATTERN = /\$\$[\s\S]*?\$\$|\$[^$\n]+\$/g;

const markdown = new MarkdownIt({ breaks: true });

function renderMarkdown(content: string): string {
  // Formulas are hidden from the parser, which would eat their `_` and `\\`.
  const formulas: string[] = [];
  const masked = content.replace(MATH_PATTERN, (formula) => {
    formulas.push(formula);

    return `§§${formulas.length - 1}§§`;
  });

  return markdown
    .render(masked)
    .replace(/§§(\d+)§§/g, (_match, index) =>
      markdown.utils.escapeHtml(formulas[Number(index)] ?? ""),
    );
}

export function toEditorHtml(content: string): string {
  const isHtml = HTML_CONTENT_PATTERN.test(content);

  if (isHtml && !LITERAL_MARKDOWN_PATTERN.test(content)) return content;

  return renderMarkdown(toArticleMarkdown(content));
}
