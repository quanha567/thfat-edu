import { describe, expect, it } from "bun:test";

import { Elysia } from "elysia";

import { errorHandlerPlugin } from "../../middlewares/error-handler";
import { bearer, createMockAuthService, type TTestRole } from "../auth/auth.test-utils";
import { studentsRoutes } from "./students.routes";
import { type StudentsService } from "./students.service";

const STUDENT_ID = "3f1c1d2e-0000-4000-8000-000000000001";

const mockStudentsService = {
  listAttempts: async () => ({ items: [], total: 0, page: 1, limit: 10 }),
} as unknown as StudentsService;

const testApp = new Elysia()
  .use(errorHandlerPlugin)
  .decorate("authService", createMockAuthService())
  .decorate("studentsService", mockStudentsService)
  .use(studentsRoutes);

function request(role?: TTestRole) {
  return testApp.handle(
    new Request(`http://localhost/students/${STUDENT_ID}/attempts`, {
      headers: role ? bearer(role) : {},
    }),
  );
}

describe("students.routes", () => {
  it("is for admins only", async () => {
    expect((await request()).status).toBe(401);
    expect((await request("student")).status).toBe(403);
    expect((await request("teacher")).status).toBe(403);
    expect((await request("admin")).status).toBe(200);
  });
});
