import { describe, expect, it } from "bun:test";

import { env } from "../../config/env";
import { escapeLike } from "../../db/like";
import { runWithWorkerContext } from "../../runtime/worker-context";
import { hashSessionToken, generateSessionToken } from "../auth/auth.service";
import { buildMediaKey, buildMediaUrl, detectImageType, UploadService } from "./upload.service";

describe("detectImageType", () => {
  it("recognises jpeg, png and webp signatures", () => {
    expect(detectImageType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))?.extension).toBe("jpg");
    expect(
      detectImageType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))?.extension,
    ).toBe("png");
    expect(
      detectImageType(new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]))
        ?.extension,
    ).toBe("webp");
  });

  it("rejects non-image content even if the MIME claims otherwise", () => {
    expect(detectImageType(new TextEncoder().encode("<svg onload=alert(1)>"))).toBeNull();
    expect(detectImageType(new Uint8Array(12))).toBeNull();
  });
});

describe("buildMediaKey", () => {
  it("builds <category>/<year>/<month>/<uuid>.<ext> from UTC date", () => {
    const key = buildMediaKey({
      category: "avatars",
      extension: "webp",
      now: new Date("2026-12-02T23:30:00Z"),
      id: "0b1c2d3e",
    });

    expect(key).toBe("avatars/2026/12/0b1c2d3e.webp");
  });

  it("generates a distinct uuid file name per call", () => {
    const a = buildMediaKey({ category: "articles", extension: "png" });
    const b = buildMediaKey({ category: "articles", extension: "png" });

    expect(a).not.toBe(b);
    expect(a).toMatch(/^articles\/\d{4}\/\d{2}\/[0-9a-f-]{36}\.png$/);
  });
});

describe("buildMediaUrl", () => {
  it("joins the CDN origin and the key", () => {
    expect(buildMediaUrl("quizzes/2026/12/x.jpg")).toBe(
      `${env.MEDIA_PUBLIC_URL}/quizzes/2026/12/x.jpg`,
    );
  });
});

describe("UploadService.uploadFile", () => {
  const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);

  it("stores the file in R2 with the detected content type and returns url + key", async () => {
    const puts: { key: string; contentType?: string }[] = [];

    const result = await runWithWorkerContext(
      {
        db: {} as never,
        rateLimiters: {},
        mediaBucket: {
          put: async (key, _value, options) => {
            puts.push({ key, contentType: options?.httpMetadata?.contentType });
          },
        },
      },
      () =>
        new UploadService().uploadFile({
          // MIME khai báo là jpeg nhưng nội dung là png: phải theo magic bytes.
          file: new File([pngBytes], "x.jpg", { type: "image/jpeg" }),
          category: "articles",
        }),
    );

    expect(puts).toHaveLength(1);
    expect(puts[0]?.contentType).toBe("image/png");
    expect(result.key).toBe(puts[0]?.key ?? "");
    expect(result.key).toMatch(/^articles\/\d{4}\/\d{2}\/.+\.png$/);
    expect(result.url).toBe(`${env.MEDIA_PUBLIC_URL}/${result.key}`);
  });

  it("rejects non-image content without touching R2", async () => {
    let called = false;

    await expect(
      runWithWorkerContext(
        {
          db: {} as never,
          rateLimiters: {},
          mediaBucket: {
            put: async () => {
              called = true;
            },
          },
        },
        () =>
          new UploadService().uploadFile({
            file: new File([new TextEncoder().encode("<svg onload=alert(1)>")], "x.png", {
              type: "image/png",
            }),
            category: "avatars",
          }),
      ),
    ).rejects.toThrow();

    expect(called).toBe(false);
  });
});

describe("escapeLike", () => {
  it("escapes LIKE wildcards", () => {
    expect(escapeLike("50%_off\\")).toBe(String.raw`50\%\_off\\`);
  });
});

describe("session tokens", () => {
  it("generates unique 256-bit tokens and stores only a stable hash", () => {
    const a = generateSessionToken();
    const b = generateSessionToken();

    expect(a).not.toBe(b);
    expect(a.length).toBeGreaterThanOrEqual(43);
    expect(hashSessionToken(a)).toBe(hashSessionToken(a));
    expect(hashSessionToken(a)).not.toBe(a);
    expect(hashSessionToken(a)).toHaveLength(64);
  });
});
