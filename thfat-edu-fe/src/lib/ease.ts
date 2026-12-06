/** Đường cong easing dùng chung cho chuyển động. Mạnh hơn `ease-out` mặc định của CSS. */
export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/** Vùng quan sát cho hiệu ứng hiện khi cuộn tới: chạy một lần, sớm hơn mép màn hình 60px. */
export const VIEWPORT_ONCE = { once: true, margin: "-60px" } as const;
