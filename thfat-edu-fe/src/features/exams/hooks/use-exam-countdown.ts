import { useEffect, useRef, useState } from "react";

export type TUseExamCountdownOptions = {
  initialSeconds: number;
  onExpire: () => void;
};

const TICK_INTERVAL_MS = 500;

/**
 * Đếm ngược dựa trên mốc deadline (đồng hồ thật) thay vì trừ dần mỗi tick, nên không bị lệch khi
 * tab bị trình duyệt giảm tần suất timer, máy sleep, hoặc render chậm. `onExpire` chỉ gọi đúng 1
 * lần.
 */
export function useExamCountdown({ initialSeconds, onExpire }: TUseExamCountdownOptions): number {
  const [deadline] = useState(() => Date.now() + initialSeconds * 1000);
  const [secondsLeft, setSecondsLeft] = useState(Math.max(0, initialSeconds));

  const onExpireRef = useRef(onExpire);
  const hasExpiredRef = useRef(false);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));

      setSecondsLeft(remaining);

      if (remaining > 0 || hasExpiredRef.current) return;

      hasExpiredRef.current = true;
      onExpireRef.current();
    };

    tick();

    const interval = setInterval(tick, TICK_INTERVAL_MS);

    document.addEventListener("visibilitychange", tick);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [deadline]);

  return secondsLeft;
}
