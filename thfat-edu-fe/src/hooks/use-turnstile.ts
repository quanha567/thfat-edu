import { IS_TURNSTILE_ENABLED, isTurnstileBlocking } from "@/lib/turnstile";
import { useState } from "react";

/**
 * Giữ token Turnstile của một form. `resetToken` phải được gọi sau mỗi lần gửi (token chỉ dùng được
 * một lần), kể cả khi gửi thất bại.
 */
export function useTurnstile() {
  const [token, setToken] = useState<string | null>(null);
  const [resetSignal, setResetSignal] = useState(0);

  function resetToken() {
    setToken(null);
    setResetSignal((current) => current + 1);
  }

  return {
    token,
    setToken,
    resetSignal,
    resetToken,
    isEnabled: IS_TURNSTILE_ENABLED,
    isBlocking: isTurnstileBlocking({ enabled: IS_TURNSTILE_ENABLED, token }),
  };
}
