import { Elysia, t } from "elysia";

import { requireAuth } from "../auth/auth.guard";
import {
  ClassActionResponseSchema,
  ClassDetailResponseSchema,
  ClassResponseSchema,
  CreateClassBodySchema,
  EnrollStudentBodySchema,
  ListClassesQuerySchema,
  PaginatedClassesResponseSchema,
  UpdateClassBodySchema,
} from "./classes.model";
import { ClassesService } from "./classes.service";

const IdParamsSchema = t.Object({ id: t.String({ format: "uuid" }) });

/** Quản trị viên quản lý Lớp học và việc xếp lớp cho Student. */
export const classesRoutes = new Elysia({ prefix: "/classes" })
  .decorate("classesService", new ClassesService())
  .use(
    requireAuth({
      roles: ["admin"],
      forbiddenMessage: "Chỉ quản trị viên mới có quyền truy cập chức năng này.",
    }),
  )
  .get("/", async ({ classesService, query }) => classesService.list(query), {
    query: ListClassesQuerySchema,
    response: PaginatedClassesResponseSchema,
    detail: { tags: ["Classes"], summary: "Danh sách lớp học (phân trang, lọc)" },
  })
  .post(
    "/",
    async ({ classesService, body, set }) => {
      const created = await classesService.create(body);

      set.status = 201;

      return created;
    },
    {
      body: CreateClassBodySchema,
      response: { 201: ClassResponseSchema },
      detail: { tags: ["Classes"], summary: "Tạo lớp học" },
    },
  )
  .get("/:id", async ({ classesService, params: { id } }) => classesService.getById(id), {
    params: IdParamsSchema,
    response: ClassDetailResponseSchema,
    detail: { tags: ["Classes"], summary: "Chi tiết lớp học kèm danh sách học sinh" },
  })
  .patch(
    "/:id",
    async ({ classesService, params: { id }, body }) => classesService.update({ id, data: body }),
    {
      params: IdParamsSchema,
      body: UpdateClassBodySchema,
      response: ClassResponseSchema,
      detail: { tags: ["Classes"], summary: "Sửa tên hoặc mã lớp" },
    },
  )
  .post("/:id/close", async ({ classesService, params: { id } }) => classesService.close(id), {
    params: IdParamsSchema,
    response: ClassResponseSchema,
    detail: { tags: ["Classes"], summary: "Đóng lớp, giữ nguyên lịch sử xếp lớp" },
  })
  .delete(
    "/:id",
    async ({ classesService, params: { id } }) => {
      await classesService.remove(id);

      return { message: "Đã xóa lớp học." };
    },
    {
      params: IdParamsSchema,
      response: ClassActionResponseSchema,
      detail: { tags: ["Classes"], summary: "Xóa lớp chưa từng có học sinh" },
    },
  )
  .post(
    "/:id/students",
    async ({ classesService, params: { id }, body, set }) => {
      await classesService.enroll({ classId: id, studentId: body.studentId });

      set.status = 201;

      return { message: "Đã xếp học sinh vào lớp." };
    },
    {
      params: IdParamsSchema,
      body: EnrollStudentBodySchema,
      response: { 201: ClassActionResponseSchema },
      detail: { tags: ["Classes"], summary: "Xếp hoặc chuyển học sinh vào lớp" },
    },
  )
  .delete(
    "/:id/students/:studentId",
    async ({ classesService, params: { id, studentId } }) => {
      await classesService.unenroll({ classId: id, studentId });

      return { message: "Đã đưa học sinh ra khỏi lớp." };
    },
    {
      params: t.Object({
        id: t.String({ format: "uuid" }),
        studentId: t.String({ format: "uuid" }),
      }),
      response: ClassActionResponseSchema,
      detail: { tags: ["Classes"], summary: "Đưa học sinh ra khỏi lớp" },
    },
  );
