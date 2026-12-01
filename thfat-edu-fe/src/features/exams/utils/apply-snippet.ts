import { type TMathSnippet } from "../constants/exam-editor.constants";

export const SNIPPET_SELECTION_TOKEN = "{{sel}}";

export type TApplySnippetOptions = {
  value: string;
  selection: { start: number; end: number };
  snippet: TMathSnippet;
};

export type TApplySnippetResult = {
  value: string;
  /** Range the caret should select after the edit (collapsed when start === end). */
  caret: { start: number; end: number };
};

/**
 * Inserts a snippet at the selection. Templates containing `{{sel}}` wrap the currently selected
 * text (or fall back to the snippet placeholder, which is left selected so typing replaces it).
 */
export function applySnippet(options: TApplySnippetOptions): TApplySnippetResult {
  const { value, selection, snippet } = options;
  const start = Math.min(selection.start, value.length);
  const end = Math.min(Math.max(selection.end, start), value.length);
  const before = value.slice(0, start);
  const after = value.slice(end);
  const tokenIndex = snippet.snippet.indexOf(SNIPPET_SELECTION_TOKEN);

  if (tokenIndex === -1) {
    const caretPos = start + snippet.snippet.length;

    return {
      value: before + snippet.snippet + after,
      caret: { start: caretPos, end: caretPos },
    };
  }

  const selected = value.slice(start, end);
  const inner = selected || snippet.placeholder || "";
  const prefix = snippet.snippet.slice(0, tokenIndex);
  const suffix = snippet.snippet.slice(tokenIndex + SNIPPET_SELECTION_TOKEN.length);
  const innerStart = start + prefix.length;

  return {
    value: before + prefix + inner + suffix + after,
    caret: selected
      ? {
          start: innerStart + inner.length + suffix.length,
          end: innerStart + inner.length + suffix.length,
        }
      : { start: innerStart, end: innerStart + inner.length },
  };
}
