import { Elysia, t } from "elysia";

import { requireAuth } from "../auth/auth.guard";
import { AuthService } from "../auth/auth.service";
import { ProgressResponseSchema } from "../progress/progress.model";
import { ListStudentAttemptsQuerySchema, PaginatedStudentAttemptsSchema } from "./students.model";
import { StudentsService } from "./students.service";

const StudentParamsSchema = t.Object({ id: t.String({ format: "uuid" }) });

export const studentsRoutes = new Elysia({ prefix: "/students" })
  .decorate("studentsService", new StudentsService())
  .decorate("authService", new AuthService())
  .use(
    requireAuth({
      roles: ["admin"],
      forbiddenMessage: "Chỉ quản trị viên mới có quyền xem hồ sơ học tập của học sinh.",
    }),
  )
  .get(
    "/:id/progress",
    async ({ studentsService, params: { id } }) => studentsService.getProgress({ studentId: id }),
    {
      params: StudentParamsSchema,
      response: ProgressResponseSchema,
      detail: { tags: ["Students"], summary: "Tiến trình luyện đề của một học sinh" },
    },
  )
  .get(
    "/:id/attempts",
    async ({ studentsService, params: { id }, query }) =>
      studentsService.listAttempts({ studentId: id, query }),
    {
      params: StudentParamsSchema,
      query: ListStudentAttemptsQuerySchema,
      response: PaginatedStudentAttemptsSchema,
      detail: { tags: ["Students"], summary: "Lịch sử làm bài của một học sinh" },
    },
  );
