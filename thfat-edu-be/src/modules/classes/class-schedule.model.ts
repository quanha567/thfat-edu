import { type Static, t } from "elysia";

import { UserGenderSchema } from "../users/user-gender.model";
import { TIME_PATTERN } from "./class-schedule.utils";

export const ClassTeacherRoleSchema = t.Union([t.Literal("lead"), t.Literal("assistant")]);
export type TClassTeacherRole = Static<typeof ClassTeacherRoleSchema>;

export const ClassTeacherResponseSchema = t.Object({
  teacherId: t.String(),
  fullName: t.String(),
  email: t.String(),
  avatarUrl: t.Nullable(t.String()),
  gender: t.Nullable(UserGenderSchema),
  role: ClassTeacherRoleSchema,
});
export type TClassTeacherResponse = Static<typeof ClassTeacherResponseSchema>;

export const AssignTeacherBodySchema = t.Object({
  teacherId: t.String({ format: "uuid" }),
  role: t.Optional(ClassTeacherRoleSchema),
});
export type TAssignTeacherBody = Static<typeof AssignTeacherBodySchema>;

export const SessionBodySchema = t.Object({
  dayOfWeek: t.Integer({ minimum: 1, maximum: 7 }),
  startTime: t.String({ pattern: TIME_PATTERN }),
  endTime: t.String({ pattern: TIME_PATTERN }),
  location: t.Optional(t.Nullable(t.String({ maxLength: 255 }))),
});
export type TSessionBody = Static<typeof SessionBodySchema>;

export const ClassSessionResponseSchema = t.Object({
  id: t.String(),
  classId: t.String(),
  dayOfWeek: t.Number(),
  startTime: t.String(),
  endTime: t.String(),
  location: t.Nullable(t.String()),
});
export type TClassSessionResponse = Static<typeof ClassSessionResponseSchema>;

/** Kết quả lưu buổi học kèm cảnh báo (giáo viên trùng giờ ở lớp khác). */
export const SessionMutationResponseSchema = t.Object({
  session: ClassSessionResponseSchema,
  warnings: t.Array(t.String()),
});
export type TSessionMutationResponse = Static<typeof SessionMutationResponseSchema>;

export const ScheduleItemResponseSchema = t.Object({
  sessionId: t.String(),
  classId: t.String(),
  classCode: t.String(),
  className: t.String(),
  dayOfWeek: t.Number(),
  startTime: t.String(),
  endTime: t.String(),
  location: t.Nullable(t.String()),
  teachers: t.Array(t.Object({ fullName: t.String(), role: ClassTeacherRoleSchema })),
});
export type TScheduleItemResponse = Static<typeof ScheduleItemResponseSchema>;

export const ScheduleResponseSchema = t.Object({
  items: t.Array(ScheduleItemResponseSchema),
});
export type TScheduleResponse = Static<typeof ScheduleResponseSchema>;
