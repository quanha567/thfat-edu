import { describe, expect, it } from "vitest";

import { isBlockedShortcut, isDevToolsOpen } from "./content-protection";

const base = { ctrlKey: false, metaKey: false, shiftKey: false };

describe("isBlockedShortcut", () => {
  it("blocks F12", () => {
    expect(isBlockedShortcut({ ...base, key: "F12" })).toBe(true);
  });

  it("blocks Ctrl+C/X/A/U/S/P and Cmd variants", () => {
    for (const key of ["c", "x", "a", "u", "s", "p", "C"]) {
      expect(isBlockedShortcut({ ...base, ctrlKey: true, key })).toBe(true);
    }

    expect(isBlockedShortcut({ ...base, metaKey: true, key: "c" })).toBe(true);
  });

  it("blocks Ctrl+Shift+I/J/C", () => {
    for (const key of ["I", "J", "C"]) {
      expect(isBlockedShortcut({ ...base, ctrlKey: true, shiftKey: true, key })).toBe(true);
    }
  });

  it("allows plain keys and unrelated shortcuts", () => {
    expect(isBlockedShortcut({ ...base, key: "c" })).toBe(false);
    expect(isBlockedShortcut({ ...base, ctrlKey: true, key: "z" })).toBe(false);
    expect(isBlockedShortcut({ ...base, ctrlKey: true, shiftKey: true, key: "z" })).toBe(false);
  });
});

describe("isDevToolsOpen", () => {
  const closed = { outerWidth: 1920, innerWidth: 1905, outerHeight: 1080, innerHeight: 960 };

  it("is false when window gaps are below threshold", () => {
    expect(isDevToolsOpen(closed)).toBe(false);
  });

  it("is true when docked on the side", () => {
    expect(isDevToolsOpen({ ...closed, innerWidth: 1400 })).toBe(true);
  });

  it("is true when docked at the bottom", () => {
    expect(isDevToolsOpen({ ...closed, innerHeight: 600 })).toBe(true);
  });
});
