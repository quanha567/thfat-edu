import { env } from "../../config/env";
import { createModuleLogger } from "../../config/logger";
import {
  MEDIA_ALLOWED_MIME_TYPES,
  MEDIA_MAX_FILE_SIZE,
  type TMediaCategory,
} from "../../config/media";
import { BadRequestError } from "../../middlewares/error-handler";
import { getMediaBucket } from "../../runtime/media-bucket";
import type { TUploadResponse } from "./upload.model";

const uploadLogger = createModuleLogger("upload");

const CACHE_CONTROL = "public, max-age=31536000, immutable";

type TDetectedImage = { extension: "jpg" | "png" | "webp"; contentType: string };

function startsWith(bytes: Uint8Array, signature: number[], offset = 0): boolean {
  return signature.every((value, index) => bytes[offset + index] === value);
}

export function detectImageType(bytes: Uint8Array): TDetectedImage | null {
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) {
    return { extension: "jpg", contentType: "image/jpeg" };
  }

  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return { extension: "png", contentType: "image/png" };
  }

  // RIFF....WEBP
  if (
    startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) &&
    startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8)
  ) {
    return { extension: "webp", contentType: "image/webp" };
  }

  return null;
}

type TBuildMediaKeyOptions = {
  category: TMediaCategory;
  extension: string;
  now?: Date;
  id?: string;
};

/** `<loại>/<năm>/<tháng>/<uuid>.<đuôi>`; tên file do BE sinh, không dùng tên người dùng đặt. */
export function buildMediaKey({
  category,
  extension,
  now = new Date(),
  id = crypto.randomUUID(),
}: TBuildMediaKeyOptions): string {
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");

  return `${category}/${year}/${month}/${id}.${extension}`;
}

export function buildMediaUrl(key: string): string {
  return `${env.MEDIA_PUBLIC_URL.replace(/\/+$/, "")}/${key}`;
}

type TUploadOptions = {
  file: File;
  category: TMediaCategory;
};

export class UploadService {
  async uploadFile({ file, category }: TUploadOptions): Promise<TUploadResponse> {
    if (!MEDIA_ALLOWED_MIME_TYPES.has(file.type)) {
      throw new BadRequestError(
        `Định dạng file không được hỗ trợ. Chỉ chấp nhận: jpg, jpeg, png, webp.`,
      );
    }

    if (file.size > MEDIA_MAX_FILE_SIZE) {
      throw new BadRequestError(`File quá lớn. Kích thước tối đa là 5MB.`);
    }

    // Không tin MIME do client gửi: kiểm tra chữ ký (magic bytes) thực của file.
    const detectedType = detectImageType(new Uint8Array(await file.slice(0, 12).arrayBuffer()));

    if (!detectedType) {
      throw new BadRequestError("Nội dung file không phải ảnh jpg, png hoặc webp hợp lệ.");
    }

    const key = buildMediaKey({ category, extension: detectedType.extension });
    const bucket = getMediaBucket();

    const startedAt = performance.now();
    const fields = { service: "r2", operation: "put", sizeBytes: file.size };

    try {
      await bucket.put(key, await file.arrayBuffer(), {
        httpMetadata: { contentType: detectedType.contentType, cacheControl: CACHE_CONTROL },
      });
    } catch (error) {
      uploadLogger.error(
        {
          ...fields,
          outcome: "failure",
          durationMs: Math.round(performance.now() - startedAt),
          err: error,
        },
        "external call failed",
      );

      throw error;
    }

    uploadLogger.info(
      { ...fields, outcome: "success", durationMs: Math.round(performance.now() - startedAt) },
      "external call completed",
    );

    return { url: buildMediaUrl(key), key };
  }
}

export const uploadService = new UploadService();
