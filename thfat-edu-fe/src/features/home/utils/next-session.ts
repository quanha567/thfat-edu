import { type TScheduleItem } from "@/features/schedule/types";

const MINUTES_PER_DAY = 24 * 60;
const MINUTES_PER_WEEK = 7 * MINUTES_PER_DAY;

type TNextSessionOptions = {
  items: TScheduleItem[];
  now: Date;
};

function toMinutes(time: string): number {
  const [hours = "0", minutes = "0"] = time.split(":");

  return Number(hours) * 60 + Number(minutes);
}

/** ISO weekday: 1 = thứ Hai … 7 = Chủ nhật (khớp `TScheduleItem.dayOfWeek`). */
function getIsoWeekday(date: Date): number {
  const day = date.getDay();

  return day === 0 ? 7 : day;
}

/** Buổi học lặp hàng tuần gần nhất tính từ `now`. Buổi đã bắt đầu hôm nay tính sang tuần sau. */
export function getNextSession({ items, now }: TNextSessionOptions): TScheduleItem | null {
  const nowMinutes =
    (getIsoWeekday(now) - 1) * MINUTES_PER_DAY + now.getHours() * 60 + now.getMinutes();
  let best: TScheduleItem | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const item of items) {
    const startMinutes = (item.dayOfWeek - 1) * MINUTES_PER_DAY + toMinutes(item.startTime);
    const distance = (startMinutes - nowMinutes + MINUTES_PER_WEEK) % MINUTES_PER_WEEK;

    if (distance < bestDistance) {
      best = item;
      bestDistance = distance;
    }
  }

  return best;
}
