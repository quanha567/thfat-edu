/**
 * Site key công khai của Cloudflare Turnstile, được nhúng lúc build. Để trống thì tắt Turnstile ở
 * FE (dev, hoặc chưa cấu hình); BE cũng chỉ bắt token khi đã đặt `TURNSTILE_SECRET_KEY`.
 */
export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

export const IS_TURNSTILE_ENABLED = TURNSTILE_SITE_KEY !== "";

export type TTurnstileGateOptions = {
  enabled: boolean;
  token: string | null;
};

/** `true` khi Turnstile bật mà chưa có token: không được gửi form đăng nhập/đăng ký. */
export function isTurnstileBlocking({ enabled, token }: TTurnstileGateOptions): boolean {
  return enabled && !token;
}
