import { env } from "../config/env";
import { createModuleLogger } from "../config/logger";
import { AppError } from "../middlewares/error-handler";

const turnstileLogger = createModuleLogger("turnstile");

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const VERIFY_TIMEOUT_MS = 5000;

export type TTurnstileAction = "login" | "register";

type TSiteverifyResponse = {
  success: boolean;
  action?: string;
  "error-codes"?: string[];
};

export type TAssertTurnstileOptions = {
  token: string | undefined;
  action: TTurnstileAction;
  request: Request;
};

export function isTurnstileEnabled(): boolean {
  return Boolean(env.TURNSTILE_SECRET_KEY);
}

function buildFailure(): AppError {
  return new AppError(
    "Xác minh chống bot không thành công. Vui lòng tải lại trang và thử lại.",
    403,
    "TURNSTILE_FAILED",
  );
}

async function callSiteverify({
  secret,
  token,
  remoteIp,
}: {
  secret: string;
  token: string;
  remoteIp: string | null;
}): Promise<TSiteverifyResponse> {
  const form = new URLSearchParams({ secret, response: token });

  if (remoteIp) {
    form.set("remoteip", remoteIp);
  }

  const response = await fetch(SITEVERIFY_URL, {
    method: "POST",
    body: form,
    signal: AbortSignal.timeout(VERIFY_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`siteverify responded with status ${response.status}`);
  }

  return (await response.json()) as TSiteverifyResponse;
}

/**
 * Xác minh token Cloudflare Turnstile cho một hành động nhạy cảm. Không làm gì nếu chưa đặt
 * `TURNSTILE_SECRET_KEY` (dev, test). Token chỉ dùng được một lần và phải được tạo với đúng
 * `action`, nên không dùng lại được token của form khác. Khi Cloudflare không phản hồi thì từ chối
 * (503) thay vì bỏ qua, vì bỏ qua sẽ cho bot đi qua đúng lúc dịch vụ gặp sự cố.
 */
export async function assertTurnstile({
  token,
  action,
  request,
}: TAssertTurnstileOptions): Promise<void> {
  const secret = env.TURNSTILE_SECRET_KEY;

  if (!secret) {
    return;
  }

  if (!token) {
    throw buildFailure();
  }

  let result: TSiteverifyResponse;

  try {
    result = await callSiteverify({
      secret,
      token,
      remoteIp: request.headers.get("cf-connecting-ip"),
    });
  } catch (error) {
    turnstileLogger.error({ err: error, action }, "turnstile verification unavailable");

    throw new AppError(
      "Không thể xác minh chống bot lúc này. Vui lòng thử lại sau.",
      503,
      "TURNSTILE_UNAVAILABLE",
    );
  }

  if (!result.success || result.action !== action) {
    turnstileLogger.warn(
      { action, returnedAction: result.action, errorCodes: result["error-codes"] },
      "turnstile verification rejected",
    );

    throw buildFailure();
  }
}
