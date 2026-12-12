import TurndownService from "turndown";
import { strikethrough, tables } from "turndown-plugin-gfm";

/** The editor saves HTML; older and AI-written articles are plain Markdown. */
export const HTML_CONTENT_PATTERN = /^\s*<(p|h[1-6]|ul|ol|blockquote|pre|hr|img|div|table)\b/i;

const EXCERPT_LENGTH = 160;

const turndown = new TurndownService({
  headingStyle: "atx",
  bulletListMarker: "-",
  codeBlockStyle: "fenced",
});

// Authors paste Markdown into the editor, so "##" and "-" must stay live syntax.
turndown.escape = (text) => text;

turndown.use([tables, strikethrough]);

// Editor cells wrap text in <p>, which would break a Markdown table row apart.
turndown.addRule("tableCell", {
  filter: ["th", "td"],
  replacement: (content, node) => {
    const start = node.previousSibling ? " " : "| ";

    return `${start}${content.trim().replace(/\n+/g, " ")} |`;
  },
});

export function toArticleMarkdown(content: string): string {
  if (!HTML_CONTENT_PATTERN.test(content)) return content;

  // The table plugin does not recognise a header row that follows <colgroup>.
  return turndown.turndown(content.replace(/<colgroup>[\s\S]*?<\/colgroup>/g, ""));
}

export function toPlainExcerpt(content: string): string {
  return toArticleMarkdown(content)
    .replace(/[#*`_~]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, EXCERPT_LENGTH)
    .trim();
}
