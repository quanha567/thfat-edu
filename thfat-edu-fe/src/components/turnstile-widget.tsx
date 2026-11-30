"use client";

import { IS_TURNSTILE_ENABLED, TURNSTILE_SITE_KEY } from "@/lib/turnstile";
import { useEffect, useRef } from "react";

const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type TTurnstileRenderOptions = {
  sitekey: string;
  action: string;
  appearance: "always" | "execute" | "interaction-only";
  theme: "auto" | "light" | "dark";
  callback: (token: string) => void;
  "expired-callback": () => void;
  "error-callback": () => void;
};

type TTurnstileApi = {
  render: (container: HTMLElement, options: TTurnstileRenderOptions) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  // Cần `interface` để khai báo bổ sung (declaration merging) cho `window`.
  interface Window {
    turnstile?: TTurnstileApi;
  }
}

let scriptPromise: Promise<void> | null = null;

function loadTurnstileScript(): Promise<void> {
  if (window.turnstile) {
    return Promise.resolve();
  }

  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");

    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("Không tải được Cloudflare Turnstile."));
    };
    document.head.appendChild(script);
  });

  return scriptPromise;
}

export type TTurnstileWidgetProps = {
  /** Phải khớp `action` mà BE kiểm tra ("login" hoặc "register"). */
  action: string;
  onToken: (token: string | null) => void;
  /** Tăng giá trị này để xin token mới (token chỉ dùng được một lần, nên tăng sau mỗi lần gửi form). */
  resetSignal?: number;
};

/**
 * Widget Turnstile chế độ `interaction-only`: thường chạy ngầm và chỉ hiện khi cần người dùng thao
 * tác. Không render gì nếu chưa cấu hình site key.
 */
export function TurnstileWidget({ action, onToken, resetSignal = 0 }: TTurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onTokenRef = useRef(onToken);

  useEffect(() => {
    onTokenRef.current = onToken;
  }, [onToken]);

  useEffect(() => {
    if (resetSignal === 0 || !widgetIdRef.current || !window.turnstile) {
      return;
    }

    window.turnstile.reset(widgetIdRef.current);
  }, [resetSignal]);

  useEffect(() => {
    if (!IS_TURNSTILE_ENABLED) {
      return;
    }

    let cancelled = false;

    loadTurnstileScript()
      .then(() => {
        const container = containerRef.current;

        if (cancelled || !container || !window.turnstile) {
          return;
        }

        widgetIdRef.current = window.turnstile.render(container, {
          sitekey: TURNSTILE_SITE_KEY,
          action,
          appearance: "interaction-only",
          theme: "auto",
          callback: (token) => onTokenRef.current(token),
          "expired-callback": () => onTokenRef.current(null),
          "error-callback": () => onTokenRef.current(null),
        });
      })
      .catch(() => onTokenRef.current(null));

    return () => {
      cancelled = true;

      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
      }

      widgetIdRef.current = null;
    };
  }, [action]);

  if (!IS_TURNSTILE_ENABLED) {
    return null;
  }

  return <div ref={containerRef} className="flex justify-center" />;
}
