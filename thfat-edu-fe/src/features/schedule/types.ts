import { type TClassTeacherRole } from "@/features/classes/types";

export type TScheduleItem = {
  sessionId: string;
  classId: string;
  classCode: string;
  className: string;
  /** 1 = thứ Hai … 7 = Chủ nhật. */
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  location: string | null;
  teachers: { fullName: string; role: TClassTeacherRole }[];
};

export type TScheduleResponse = {
  items: TScheduleItem[];
};
