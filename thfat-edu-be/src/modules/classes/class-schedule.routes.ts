import { Elysia, t } from "elysia";

import { requireAuth } from "../auth/auth.guard";
import {
  AssignTeacherBodySchema,
  ClassTeacherResponseSchema,
  ScheduleResponseSchema,
  SessionBodySchema,
  SessionMutationResponseSchema,
} from "./class-schedule.model";
import { ClassScheduleService } from "./class-schedule.service";
import { ClassActionResponseSchema } from "./classes.model";

const ClassParamsSchema = t.Object({ id: t.String({ format: "uuid" }) });
const SessionParamsSchema = t.Object({
  id: t.String({ format: "uuid" }),
  sessionId: t.String({ format: "uuid" }),
});
const TeacherParamsSchema = t.Object({
  id: t.String({ format: "uuid" }),
  teacherId: t.String({ format: "uuid" }),
});

/** Quản trị viên gán giáo viên và đặt thời khóa biểu cho lớp. */
export const classScheduleRoutes = new Elysia({ prefix: "/classes" })
  .decorate("classScheduleService", new ClassScheduleService())
  .use(
    requireAuth({
      roles: ["admin"],
      forbiddenMessage: "Chỉ quản trị viên mới có quyền truy cập chức năng này.",
    }),
  )
  .post(
    "/:id/teachers",
    async ({ classScheduleService, params: { id }, body }) =>
      classScheduleService.assignTeacher({ classId: id, data: body }),
    {
      params: ClassParamsSchema,
      body: AssignTeacherBodySchema,
      response: t.Array(ClassTeacherResponseSchema),
      detail: { tags: ["Classes"], summary: "Gán hoặc đổi vai trò giáo viên của lớp" },
    },
  )
  .delete(
    "/:id/teachers/:teacherId",
    async ({ classScheduleService, params: { id, teacherId } }) => {
      await classScheduleService.removeTeacher({ classId: id, teacherId });

      return { message: "Đã gỡ giáo viên khỏi lớp." };
    },
    {
      params: TeacherParamsSchema,
      response: ClassActionResponseSchema,
      detail: { tags: ["Classes"], summary: "Gỡ giáo viên khỏi lớp" },
    },
  )
  .post(
    "/:id/sessions",
    async ({ classScheduleService, params: { id }, body, set }) => {
      const result = await classScheduleService.createSession({ classId: id, data: body });

      set.status = 201;

      return result;
    },
    {
      params: ClassParamsSchema,
      body: SessionBodySchema,
      response: { 201: SessionMutationResponseSchema },
      detail: { tags: ["Classes"], summary: "Thêm buổi học lặp hàng tuần" },
    },
  )
  .patch(
    "/:id/sessions/:sessionId",
    async ({ classScheduleService, params: { id, sessionId }, body }) =>
      classScheduleService.updateSession({ classId: id, sessionId, data: body }),
    {
      params: SessionParamsSchema,
      body: SessionBodySchema,
      response: SessionMutationResponseSchema,
      detail: { tags: ["Classes"], summary: "Sửa buổi học" },
    },
  )
  .delete(
    "/:id/sessions/:sessionId",
    async ({ classScheduleService, params: { id, sessionId } }) => {
      await classScheduleService.deleteSession({ classId: id, sessionId });

      return { message: "Đã xóa buổi học." };
    },
    {
      params: SessionParamsSchema,
      response: ClassActionResponseSchema,
      detail: { tags: ["Classes"], summary: "Xóa buổi học" },
    },
  );

/** Lịch học của chính người đăng nhập (Student hoặc Teacher). */
export const scheduleRoutes = new Elysia({ prefix: "/schedule" })
  .decorate("classScheduleService", new ClassScheduleService())
  .use(
    requireAuth({
      roles: ["student", "teacher"],
      forbiddenMessage: "Chỉ học sinh và giáo viên mới có lịch học.",
    }),
  )
  .get(
    "/me",
    async ({ classScheduleService, currentUser }) => {
      const role = currentUser.role === "teacher" ? "teacher" : "student";

      return classScheduleService.getMySchedule({ userId: currentUser.id, role });
    },
    {
      response: ScheduleResponseSchema,
      detail: { tags: ["Schedule"], summary: "Lịch học hàng tuần của tôi" },
    },
  );
