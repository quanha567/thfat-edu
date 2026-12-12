import { describe, expect, it } from "vitest";

import { cn } from "./utils";

describe("cn with project type classes", () => {
  it.each(["text-xxs", "text-h1", "text-label", "text-caption", "text-body-sm"])(
    "keeps the text colour next to %s",
    (size) => {
      expect(cn("text-primary-foreground", size)).toBe(`text-primary-foreground ${size}`);
    },
  );

  it("lets a later font size replace an earlier one", () => {
    expect(cn("text-xs", "text-xxs")).toBe("text-xxs");
  });
});
