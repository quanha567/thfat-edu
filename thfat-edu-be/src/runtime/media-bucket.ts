import { getWorkerContext, type TMediaBucket } from "./worker-context";

const DEV_BUCKET_NAME = "thfat-edu-media";

type TPutOptions = Parameters<TMediaBucket["put"]>[2];

/**
 * Remote bindings của wrangler không chạy dưới Bun (oven-sh/bun#39247), nên ngoài Workers ta gọi
 * CLI `wrangler r2 object put --remote` (chạy bằng Node, dùng phiên `wrangler login`). Chậm hơn vài
 * giây mỗi ảnh nhưng chỉ dùng khi dev, không cần thêm secret. Dev ghi vào cùng bucket với
 * production (ADR 0007).
 */
function createWranglerBucket(): TMediaBucket {
  return {
    async put(key, value, options: TPutOptions) {
      const extension = key.split(".").pop() ?? "bin";
      const tempFile = `${process.env.TEMP ?? process.env.TMPDIR ?? "."}/thfat-media-${crypto.randomUUID()}.${extension}`;

      await Bun.write(tempFile, value);

      try {
        const args = [
          "wrangler",
          "r2",
          "object",
          "put",
          `${DEV_BUCKET_NAME}/${key}`,
          "--file",
          tempFile,
          "--remote",
        ];

        if (options?.httpMetadata?.contentType) {
          args.push("--content-type", options.httpMetadata.contentType);
        }

        if (options?.httpMetadata?.cacheControl) {
          args.push("--cache-control", options.httpMetadata.cacheControl);
        }

        const proc = Bun.spawn(["bunx", ...args], { stdout: "pipe", stderr: "pipe" });
        const exitCode = await proc.exited;

        if (exitCode !== 0) {
          throw new Error(
            `wrangler r2 object put failed: ${await new Response(proc.stderr).text()}`,
          );
        }
      } finally {
        await Bun.file(tempFile).delete();
      }
    },
  };
}

/** Trên Workers lấy bucket từ worker context; ngoài Workers dùng wrangler CLI (xem trên). */
export function getMediaBucket(): TMediaBucket {
  return getWorkerContext()?.mediaBucket ?? createWranglerBucket();
}
