import { describe, expect, it } from "vitest";

import { CHEM_SNIPPETS, MATH_SNIPPETS } from "../constants/exam-editor.constants";
import { applySnippet } from "./apply-snippet";

const FORMULA = CHEM_SNIPPETS[0];
const FRACTION = MATH_SNIPPETS[0];

describe("applySnippet", () => {
  it("inserts a plain snippet and puts the caret after it", () => {
    if (!FRACTION) throw new Error("missing snippet");
    const result = applySnippet({
      value: "ab",
      selection: { start: 1, end: 1 },
      snippet: FRACTION,
    });

    expect(result.value).toBe("a$\\frac{a}{b}$b");
    expect(result.caret.start).toBe(1 + FRACTION.snippet.length);
  });

  it("wraps selected text in a chemistry template", () => {
    if (!FORMULA) throw new Error("missing snippet");
    const result = applySnippet({
      value: "Dung dịch H2SO4 đặc",
      selection: { start: 10, end: 15 },
      snippet: FORMULA,
    });

    expect(result.value).toBe("Dung dịch $\\ce{H2SO4}$ đặc");
  });

  it("selects the placeholder when nothing is selected", () => {
    if (!FORMULA) throw new Error("missing snippet");
    const result = applySnippet({
      value: "",
      selection: { start: 0, end: 0 },
      snippet: FORMULA,
    });

    expect(result.value).toBe("$\\ce{H2SO4}$");
    expect(result.value.slice(result.caret.start, result.caret.end)).toBe("H2SO4");
  });
});
