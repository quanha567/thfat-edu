import { type Static, t } from "elysia";

import { UserGenderSchema } from "../users/user-gender.model";
import { ClassSessionResponseSchema, ClassTeacherResponseSchema } from "./class-schedule.model";

export const CLASS_CODE_PATTERN = "^[A-Za-z0-9]{1,20}$";

export const ClassStatusSchema = t.Union([t.Literal("active"), t.Literal("closed")]);
export type TClassStatus = Static<typeof ClassStatusSchema>;

export const ClassStatusFilterSchema = t.Union([t.Literal("all"), ClassStatusSchema]);

const ClassCodeSchema = t.String({ pattern: CLASS_CODE_PATTERN });
const ClassNameSchema = t.String({ minLength: 1, maxLength: 255 });
const AcademicYearSchema = t.Integer({ minimum: 2000, maximum: 2100 });

export const CreateClassBodySchema = t.Object({
  code: ClassCodeSchema,
  name: ClassNameSchema,
  academicYear: AcademicYearSchema,
});
export type TCreateClassBody = Static<typeof CreateClassBodySchema>;

export const UpdateClassBodySchema = t.Object({
  code: t.Optional(ClassCodeSchema),
  name: t.Optional(ClassNameSchema),
});
export type TUpdateClassBody = Static<typeof UpdateClassBodySchema>;

export const ListClassesQuerySchema = t.Object({
  page: t.Optional(t.Numeric({ default: 1, minimum: 1 })),
  limit: t.Optional(t.Numeric({ default: 20, minimum: 1, maximum: 100 })),
  search: t.Optional(t.String()),
  academicYear: t.Optional(t.Numeric()),
  status: t.Optional(ClassStatusFilterSchema),
});
export type TListClassesQuery = Static<typeof ListClassesQuerySchema>;

export const ClassResponseSchema = t.Object({
  id: t.String(),
  code: t.String(),
  name: t.String(),
  academicYear: t.Number(),
  status: ClassStatusSchema,
  studentCount: t.Number(),
  createdAt: t.String(),
  updatedAt: t.String(),
});
export type TClassResponse = Static<typeof ClassResponseSchema>;

export const ClassStudentResponseSchema = t.Object({
  userId: t.String(),
  fullName: t.String(),
  email: t.String(),
  avatarUrl: t.Nullable(t.String()),
  gender: t.Nullable(UserGenderSchema),
  studentCode: t.Nullable(t.String()),
  joinedAt: t.String(),
});
export type TClassStudentResponse = Static<typeof ClassStudentResponseSchema>;

export const ClassDetailResponseSchema = t.Composite([
  ClassResponseSchema,
  t.Object({
    students: t.Array(ClassStudentResponseSchema),
    teachers: t.Array(ClassTeacherResponseSchema),
    sessions: t.Array(ClassSessionResponseSchema),
  }),
]);
export type TClassDetailResponse = Static<typeof ClassDetailResponseSchema>;

export const PaginatedClassesResponseSchema = t.Object({
  items: t.Array(ClassResponseSchema),
  total: t.Number(),
  page: t.Number(),
  limit: t.Number(),
});
export type TPaginatedClassesResponse = Static<typeof PaginatedClassesResponseSchema>;

export const EnrollStudentBodySchema = t.Object({
  studentId: t.String({ format: "uuid" }),
});
export type TEnrollStudentBody = Static<typeof EnrollStudentBodySchema>;

/** Lớp đang hoạt động của một Student, dùng trong danh sách User và hồ sơ cá nhân. */
export const CurrentClassSchema = t.Object({
  id: t.String(),
  code: t.String(),
  name: t.String(),
  academicYear: t.Number(),
});
export type TCurrentClass = Static<typeof CurrentClassSchema>;

export const ClassActionResponseSchema = t.Object({ message: t.String() });
