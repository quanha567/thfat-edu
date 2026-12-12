import { formatScore } from "@/features/progress/utils/progress.utils";

import { type TStudentAttempt } from "./types";

export function formatAttemptDate(iso: string): string {
  return new Date(iso).toLocaleString("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Asia/Ho_Chi_Minh",
  });
}

export function formatDuration(seconds: number | null): string {
  if (seconds === null) return "—";

  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;

  return minutes > 0 ? `${minutes} phút ${rest} giây` : `${rest} giây`;
}

export function formatAttemptScore({ score, totalPoints }: TStudentAttempt): string {
  if (score === null) return "—";

  return `${formatScore(score)}/${formatScore(totalPoints)}`;
}
