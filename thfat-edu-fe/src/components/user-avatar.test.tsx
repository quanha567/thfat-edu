import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { getDefaultAvatar, getInitials, UserAvatar } from "./user-avatar";

describe("getDefaultAvatar", () => {
  it("picks a stable image per gender and none for other/unset", () => {
    expect(getDefaultAvatar("male", "Nguyễn Văn A")).toMatch(/avatar-boy-[12]\.jpg$/);
    expect(getDefaultAvatar("female", "Trần Thị B")).toMatch(/avatar-girl-[12]\.jpg$/);
    expect(getDefaultAvatar("male", "Nguyễn Văn A")).toBe(getDefaultAvatar("male", "Nguyễn Văn A"));
    expect(getDefaultAvatar("other", "Lê C")).toBeNull();
    expect(getDefaultAvatar(null)).toBeNull();
    expect(getDefaultAvatar(undefined)).toBeNull();
  });
});

describe("getInitials", () => {
  it("uses first and last word initials", () => {
    expect(getInitials("Nguyễn Văn A")).toBe("NA");
    expect(getInitials("Summer")).toBe("S");
    expect(getInitials("  ")).toBe("?");
    expect(getInitials(null)).toBe("?");
  });
});

describe("UserAvatar", () => {
  it("renders initials when there is no image and no gender", () => {
    const html = renderToStaticMarkup(<UserAvatar name="Nguyễn Văn A" />);

    expect(html).toContain("NA");
    expect(html).toContain('aria-label="Nguyễn Văn A"');
  });

  it("renders initials as the loading fallback behind the gender default", () => {
    const html = renderToStaticMarkup(<UserAvatar name="Trần Thị B" gender="female" />);

    expect(html).toContain("TB");
  });

  it("hides from assistive tech when there is no name", () => {
    const html = renderToStaticMarkup(<UserAvatar />);

    expect(html).toContain('aria-hidden="true"');
  });
});
