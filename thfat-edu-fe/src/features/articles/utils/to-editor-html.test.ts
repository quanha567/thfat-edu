// @vitest-environment jsdom
import { Editor } from "@tiptap/react";
import { describe, expect, it } from "vitest";

import { TIPTAP_EXTENSIONS } from "../components/tiptap-editor/tiptap-extensions";
import { toArticleMarkdown } from "./to-article-markdown";
import { toEditorHtml } from "./to-editor-html";

function loadInEditor(content: string): string {
  const editor = new Editor({ extensions: TIPTAP_EXTENSIONS, content: toEditorHtml(content) });
  const html = editor.getHTML();

  editor.destroy();

  return html;
}

const AI_MARKDOWN = [
  "# Tiêu đề",
  "> **Tóm tắt**",
  "---",
  "#### Mục nhỏ",
  "* Viết $n_{\\text{Me}} \\times a_1$ mol",
  "| Chất | Số e |\n|---|---|\n| Fe | $2e^-$ |",
].join("\n\n");

describe("AI Markdown in the editor", () => {
  it("becomes real headings, quotes, lists and tables", () => {
    const html = loadInEditor(AI_MARKDOWN);

    expect(html).toContain("<h1>Tiêu đề</h1>");
    expect(html).toContain("<h4>Mục nhỏ</h4>");
    expect(html).toContain("<blockquote>");
    expect(html).toContain("<ul>");
    expect(html).toContain("<table");
    expect(html).not.toContain("**");
  });

  it("survives saving and displaying again", () => {
    const shown = toArticleMarkdown(loadInEditor(AI_MARKDOWN));

    expect(shown).toContain("$n_{\\text{Me}} \\times a_1$");
    expect(shown).toContain("| Chất | Số e |\n| --- | --- |\n| Fe | $2e^-$ |");
  });
});

describe("toEditorHtml", () => {
  it("keeps clean editor HTML unchanged", () => {
    const html = "<p><u>Gạch chân</u></p>";

    expect(toEditorHtml(html)).toBe(html);
  });

  it("converts Markdown typed inside paragraphs", () => {
    expect(toEditorHtml("<p>## Mục</p>")).toContain("<h2>Mục</h2>");
  });
});
