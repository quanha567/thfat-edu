import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CLASS_TEACHER_ROLE_LABELS, DAY_OF_WEEK_OPTIONS } from "@/features/classes/constants";
import { cn } from "@/lib/utils";
import { Clock, MapPin } from "lucide-react";

import { type TScheduleItem } from "../types";

export type TWeeklyScheduleProps = {
  items: TScheduleItem[];
  /** Có nhiều lớp thì hiện tên lớp trên từng buổi (Teacher dạy nhiều lớp). */
  showClass: boolean;
  /** Thứ hôm nay (1–7) để làm nổi bật cột tương ứng. */
  today: number;
};

/** Lịch tuần: mỗi thứ một thẻ, chỉ hiện những thứ có buổi học. */
export function WeeklySchedule({ items, showClass, today }: TWeeklyScheduleProps) {
  const days = DAY_OF_WEEK_OPTIONS.map((day) => ({
    ...day,
    sessions: items.filter((item) => item.dayOfWeek === day.value),
  })).filter((day) => day.sessions.length > 0);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {days.map((day) => (
        <Card key={day.value} className={cn(day.value === today && "border-primary/60 shadow-sm")}>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center justify-between text-sm">
              <span>{day.label}</span>
              {day.value === today && (
                <span className="text-primary text-xs font-medium">Hôm nay</span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {day.sessions.map((session) => (
              <div key={session.sessionId} className="space-y-1 border-l-2 pl-3">
                <div className="text-foreground flex items-center gap-1.5 text-sm font-semibold">
                  <Clock className="text-muted-foreground size-3.5" />
                  {session.startTime}–{session.endTime}
                </div>
                {showClass && (
                  <div className="text-foreground text-xs">
                    Lớp {session.classCode} · {session.className}
                  </div>
                )}
                {session.teachers.length > 0 && (
                  <div className="text-muted-foreground text-xs">
                    {session.teachers
                      .map(
                        (teacher) =>
                          `${teacher.fullName} (${CLASS_TEACHER_ROLE_LABELS[teacher.role]})`,
                      )
                      .join(", ")}
                  </div>
                )}
                {session.location && (
                  <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
                    <MapPin className="size-3.5 shrink-0" />
                    <span className="break-all">{session.location}</span>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
