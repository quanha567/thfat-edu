import { getWorkerContext, type TMediaBucket } from "./worker-context";

const DEV_BUCKET_NAME = "thfat-edu-media";

type TPutOptions = Parameters<TMediaBucket["put"]>[2];

type TFsModule = {
  writeFile: (path: string, data: Uint8Array) => Promise<void>;
  rm: (path: string, options: { force: boolean }) => Promise<void>;
};

type TChildProcessModule = {
  execFile: (
    ...parameters: [
      file: string,
      args: string[],
      options: { shell: boolean },
      callback: (error: Error | null, stdout: string, stderr: string) => void,
    ]
  ) => void;
};

type TOsModule = { tmpdir: () => string };

// Tên module nằm trong biến để esbuild không đóng gói chúng vào bundle Worker (chỉ chạy khi dev).
async function importNode<TModule>(name: string): Promise<TModule> {
  return (await import(name)) as TModule;
}

type TRunWranglerOptions = {
  args: string[];
  childProcess: TChildProcessModule;
};

function runWrangler({ args, childProcess }: TRunWranglerOptions): Promise<void> {
  return new Promise((resolve, reject) => {
    // shell: true để Windows chạy được `bunx.cmd`.
    childProcess.execFile("bunx", ["wrangler", ...args], { shell: true }, (error, _out, stderr) => {
      if (error) {
        reject(
          new Error(`wrangler ${args.slice(0, 4).join(" ")} failed: ${stderr || error.message}`),
        );

        return;
      }

      resolve();
    });
  });
}

/**
 * Remote bindings của wrangler không chạy dưới Bun (oven-sh/bun#39247), nên ngoài Workers ta gọi
 * CLI `wrangler r2 object put --remote` (chạy bằng Node, dùng phiên `wrangler login`). Chậm hơn vài
 * giây mỗi ảnh nhưng chỉ dùng khi dev, không cần thêm secret. Dev ghi vào cùng bucket với
 * production (ADR 0007).
 */
function createWranglerBucket(): TMediaBucket {
  return {
    async put(key, value, options: TPutOptions) {
      const [fs, childProcess, os] = await Promise.all([
        importNode<TFsModule>("node:fs/promises"),
        importNode<TChildProcessModule>("node:child_process"),
        importNode<TOsModule>("node:os"),
      ]);

      const extension = key.split(".").pop() ?? "bin";
      const tempFile = `${os.tmpdir()}/thfat-media-${crypto.randomUUID()}.${extension}`;

      await fs.writeFile(tempFile, new Uint8Array(value));

      const args = [
        "r2",
        "object",
        "put",
        `${DEV_BUCKET_NAME}/${key}`,
        "--file",
        `"${tempFile}"`,
        "--remote",
      ];

      if (options?.httpMetadata?.contentType) {
        args.push("--content-type", options.httpMetadata.contentType);
      }

      if (options?.httpMetadata?.cacheControl) {
        args.push("--cache-control", `"${options.httpMetadata.cacheControl}"`);
      }

      try {
        await runWrangler({ args, childProcess });
      } finally {
        await fs.rm(tempFile, { force: true });
      }
    },
  };
}

/** Trên Workers lấy bucket từ worker context; ngoài Workers dùng wrangler CLI (xem trên). */
export function getMediaBucket(): TMediaBucket {
  return getWorkerContext()?.mediaBucket ?? createWranglerBucket();
}
