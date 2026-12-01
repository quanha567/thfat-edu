export const TIME_PATTERN = "^([01]\\d|2[0-3]):[0-5]\\d$";

const TIME_REGEX = new RegExp(TIME_PATTERN);
const MINUTES_PER_HOUR = 60;

/** `"HH:MM"` hoặc `"HH:MM:SS"` (kiểu `time` của Postgres) thành số phút kể từ 00:00. */
export function toMinutes(time: string): number {
  const [hours = "0", minutes = "0"] = time.split(":");

  return Number(hours) * MINUTES_PER_HOUR + Number(minutes);
}

/** Cắt giây khỏi giá trị `time` của Postgres: `"08:30:00"` thành `"08:30"`. */
export function formatTime(time: string): string {
  return time.slice(0, 5);
}

export function isValidTime(time: string): boolean {
  return TIME_REGEX.test(time);
}

export type TTimeRange = {
  startTime: string;
  endTime: string;
};

/** Hai khoảng giờ chỉ trùng khi giao nhau thật sự; chạm đầu mút (hết 9:00, bắt đầu 9:00) thì không. */
export function rangesOverlap(first: TTimeRange, second: TTimeRange): boolean {
  return (
    toMinutes(first.startTime) < toMinutes(second.endTime) &&
    toMinutes(second.startTime) < toMinutes(first.endTime)
  );
}
