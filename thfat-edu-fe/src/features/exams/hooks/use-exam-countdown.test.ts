/** @vitest-environment jsdom */

import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useExamCountdown } from "./use-exam-countdown";

describe("useExamCountdown", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("counts down in real time", () => {
    const { result } = renderHook(() =>
      useExamCountdown({ initialSeconds: 90 * 60, onExpire: vi.fn<() => void>() }),
    );

    act(() => {
      vi.advanceTimersByTime(60_000);
    });

    expect(result.current).toBe(89 * 60);
  });

  it("stays accurate when timers are throttled (background tab / sleep)", () => {
    const { result } = renderHook(() =>
      useExamCountdown({ initialSeconds: 60 * 60, onExpire: vi.fn<() => void>() }),
    );

    // Đồng hồ thật chạy 30 phút nhưng timer chỉ kịp bắn một lần.
    act(() => {
      vi.setSystemTime(Date.now() + 30 * 60_000);
      document.dispatchEvent(new Event("visibilitychange"));
    });

    expect(result.current).toBe(30 * 60);
  });

  it("calls onExpire exactly once", () => {
    const onExpire = vi.fn<() => void>();

    renderHook(() => useExamCountdown({ initialSeconds: 3, onExpire }));

    act(() => {
      vi.advanceTimersByTime(10_000);
    });

    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it("does not restart when onExpire identity changes", () => {
    const onExpire = vi.fn<() => void>();
    const { rerender, result } = renderHook(
      ({ cb }) => useExamCountdown({ initialSeconds: 5, onExpire: cb }),
      { initialProps: { cb: vi.fn<() => void>() } },
    );

    act(() => {
      vi.advanceTimersByTime(2_000);
    });
    rerender({ cb: onExpire });
    act(() => {
      vi.advanceTimersByTime(3_000);
    });

    expect(result.current).toBe(0);
    expect(onExpire).toHaveBeenCalledTimes(1);
  });
});
