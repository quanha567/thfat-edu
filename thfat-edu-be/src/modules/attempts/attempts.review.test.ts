import { beforeEach, describe, expect, it } from "bun:test";

import { eq } from "drizzle-orm";

import type { Database } from "../../db";
import { createMemoryDatabase } from "../../db/memory";
import {
  classEnrollments,
  classes,
  classTeachers,
  examAnswers,
  examAttempts,
  quizQuestions,
  quizSections,
  quizSubItems,
  quizzes,
  users,
} from "../../db/schema";
import { ForbiddenError, NotFoundError } from "../../middlewares/error-handler";
import { SettingsService } from "../settings/settings.service";
import { AttemptsService } from "./attempts.service";

type TIds = {
  quizId: string;
  student: string;
  otherStudent: string;
  leadTeacher: string;
  assistantTeacher: string;
  outsiderTeacher: string;
  admin: string;
  classId: string;
  trueFalseSubItem: string;
  shortAnswerSubItem: string;
  attemptId: string;
};

let database: Database;
let service: AttemptsService;
let ids: TIds;

async function seedUser({ id, role }: { id: string; role: "student" | "teacher" | "admin" }) {
  await database.insert(users).values({ id, email: `${id}@example.com`, fullName: id, role });
}

async function seedQuiz({ allowAnswerReview }: { allowAnswerReview: boolean }) {
  const quizId = crypto.randomUUID();
  const sectionTf = crypto.randomUUID();
  const sectionShort = crypto.randomUUID();
  const questionTf = crypto.randomUUID();
  const questionShort = crypto.randomUUID();
  const trueFalseSubItem = crypto.randomUUID();
  const shortAnswerSubItem = crypto.randomUUID();

  await database.insert(quizzes).values({
    id: quizId,
    code: `VSAT-${quizId.slice(0, 4)}`,
    title: "Đề thử",
    allowAnswerReview,
    showScoreImmediately: false,
  });
  await database.insert(quizSections).values([
    {
      id: sectionShort,
      quizId,
      sectionType: "short_answer",
      title: "Trả lời ngắn",
      orderIndex: 1,
    },
    {
      id: sectionTf,
      quizId,
      sectionType: "true_false",
      title: "Đúng sai",
      orderIndex: 0,
    },
  ]);
  await database.insert(quizQuestions).values([
    {
      id: questionTf,
      sectionId: sectionTf,
      contextContent: "Câu ĐS",
      orderIndex: 0,
    },
    {
      id: questionShort,
      sectionId: sectionShort,
      contextContent: "Câu TLN",
      orderIndex: 0,
    },
  ]);
  await database.insert(quizSubItems).values([
    {
      id: trueFalseSubItem,
      questionId: questionTf,
      label: "a",
      content: "Mệnh đề a",
      correctAnswer: "true",
      explanation: "Vì a đúng",
      points: "1.00",
    },
    {
      id: shortAnswerSubItem,
      questionId: questionShort,
      label: "1",
      content: "Tính 5 + 7",
      correctAnswer: "12",
      acceptableAnswers: ["12.0"],
      explanation: null,
      points: "1.50",
    },
  ]);

  return { quizId, trueFalseSubItem, shortAnswerSubItem };
}

async function seedAttempt({
  quizId,
  userId,
  status,
}: {
  quizId: string;
  userId: string;
  status: "in_progress" | "submitted";
}): Promise<string> {
  const id = crypto.randomUUID();

  await database.insert(examAttempts).values({
    id,
    quizId,
    userId,
    status,
    score: status === "submitted" ? "1.00" : null,
    startedAt: new Date(Date.now() - 60 * 60 * 1000),
    submittedAt: status === "submitted" ? new Date() : null,
  });

  return id;
}

beforeEach(async () => {
  database = createMemoryDatabase().db as unknown as Database;
  service = new AttemptsService(database, new SettingsService(database));

  const quiz = await seedQuiz({ allowAnswerReview: true });
  const people = {
    student: crypto.randomUUID(),
    otherStudent: crypto.randomUUID(),
    leadTeacher: crypto.randomUUID(),
    assistantTeacher: crypto.randomUUID(),
    outsiderTeacher: crypto.randomUUID(),
    admin: crypto.randomUUID(),
  };

  await seedUser({ id: people.student, role: "student" });
  await seedUser({ id: people.otherStudent, role: "student" });
  await seedUser({ id: people.leadTeacher, role: "teacher" });
  await seedUser({ id: people.assistantTeacher, role: "teacher" });
  await seedUser({ id: people.outsiderTeacher, role: "teacher" });
  await seedUser({ id: people.admin, role: "admin" });

  const classId = crypto.randomUUID();

  await database.insert(classes).values({
    id: classId,
    code: "12A1",
    name: "Lớp 12A1",
    academicYear: 2026,
  });
  await database.insert(classTeachers).values([
    { classId, teacherId: people.leadTeacher, role: "lead" },
    { classId, teacherId: people.assistantTeacher, role: "assistant" },
  ]);
  await database.insert(classEnrollments).values({ classId, studentId: people.student });

  const attemptId = await seedAttempt({
    quizId: quiz.quizId,
    userId: people.student,
    status: "submitted",
  });

  await database.insert(examAnswers).values([
    {
      attemptId,
      subItemId: quiz.trueFalseSubItem,
      selectedAnswer: "false",
      isCorrect: false,
      pointsEarned: "0.00",
      isFlagged: true,
    },
    {
      attemptId,
      subItemId: quiz.shortAnswerSubItem,
      selectedAnswer: "12",
      isCorrect: true,
      pointsEarned: "1.50",
    },
  ]);

  ids = { ...people, ...quiz, classId, attemptId };
});

describe("AttemptsService.getAttemptReview - học sinh xem bài của mình", () => {
  it("trả đáp án, lời giải và bài làm khi đề đã bật xem đáp án", async () => {
    const review = await service.getAttemptReview({
      attemptId: ids.attemptId,
      viewer: { id: ids.student, role: "student" },
    });

    expect(review.viewer).toBe("owner");
    expect(review.quizTitle).toBe("Đề thử");
    expect(review.student.id).toBe(ids.student);

    const [trueFalse, shortAnswer] = review.sections;

    expect(trueFalse?.title).toBe("Đúng sai");
    expect(shortAnswer?.title).toBe("Trả lời ngắn");

    const tfItem = trueFalse?.questions[0]?.subItems[0];

    expect(tfItem).toMatchObject({
      subItemId: ids.trueFalseSubItem,
      selectedAnswer: "false",
      correctAnswer: "true",
      isCorrect: false,
      // Đúng/Sai tính điểm theo cả câu nên từng ý không có điểm riêng.
      pointsEarned: null,
      points: null,
      isFlagged: true,
      explanation: "Vì a đúng",
    });

    expect(trueFalse?.questions[0]?.points).toEqual({
      earned: "0.00",
      max: "6.00",
    });
    expect(shortAnswer?.questions[0]?.points).toEqual({
      earned: "6.00",
      max: "6.00",
    });

    const shortItem = shortAnswer?.questions[0]?.subItems[0];

    expect(shortItem).toMatchObject({
      correctAnswer: "12",
      acceptableAnswers: ["12.0"],
      explanation: null,
      isCorrect: true,
      pointsEarned: "6.00",
      points: "6.00",
    });
  });

  it("trả điểm kể cả khi đề đang ẩn điểm (showScoreImmediately = false)", async () => {
    const review = await service.getAttemptReview({
      attemptId: ids.attemptId,
      viewer: { id: ids.student, role: "student" },
    });

    expect(review.score).toBe("1.00");
  });

  it("từ chối khi đề chưa bật xem đáp án", async () => {
    await database
      .update(quizzes)
      .set({ allowAnswerReview: false })
      .where(eq(quizzes.id, ids.quizId));

    await expect(
      service.getAttemptReview({
        attemptId: ids.attemptId,
        viewer: { id: ids.student, role: "student" },
      }),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("công tắc có hiệu lực ngay cho bài đã nộp từ trước", async () => {
    await database
      .update(quizzes)
      .set({ allowAnswerReview: false })
      .where(eq(quizzes.id, ids.quizId));
    await expect(
      service.getAttemptReview({
        attemptId: ids.attemptId,
        viewer: { id: ids.student, role: "student" },
      }),
    ).rejects.toBeInstanceOf(ForbiddenError);

    await database
      .update(quizzes)
      .set({ allowAnswerReview: true })
      .where(eq(quizzes.id, ids.quizId));

    const review = await service.getAttemptReview({
      attemptId: ids.attemptId,
      viewer: { id: ids.student, role: "student" },
    });

    expect(review.attemptId).toBe(ids.attemptId);
  });

  it("từ chối khi học sinh đang làm lần thi lại của cùng đề", async () => {
    await seedAttempt({
      quizId: ids.quizId,
      userId: ids.student,
      status: "in_progress",
    });

    await expect(
      service.getAttemptReview({
        attemptId: ids.attemptId,
        viewer: { id: ids.student, role: "student" },
      }),
    ).rejects.toThrow(/đang làm/i);
  });

  it("từ chối học sinh khác xem bài của bạn", async () => {
    await expect(
      service.getAttemptReview({
        attemptId: ids.attemptId,
        viewer: { id: ids.otherStudent, role: "student" },
      }),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("trả 404 khi attempt chưa nộp hoặc không tồn tại", async () => {
    const inProgress = await seedAttempt({
      quizId: ids.quizId,
      userId: ids.otherStudent,
      status: "in_progress",
    });

    await expect(
      service.getAttemptReview({
        attemptId: inProgress,
        viewer: { id: ids.otherStudent, role: "student" },
      }),
    ).rejects.toBeInstanceOf(NotFoundError);
    await expect(
      service.getAttemptReview({
        attemptId: crypto.randomUUID(),
        viewer: { id: ids.student, role: "student" },
      }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe("AttemptsService.getAttemptReview - giáo viên và admin", () => {
  beforeEach(async () => {
    await database
      .update(quizzes)
      .set({ allowAnswerReview: false })
      .where(eq(quizzes.id, ids.quizId));
  });

  it("giáo viên chính và phụ của lớp xem được dù công tắc tắt", async () => {
    for (const teacherId of [ids.leadTeacher, ids.assistantTeacher]) {
      const review = await service.getAttemptReview({
        attemptId: ids.attemptId,
        viewer: { id: teacherId, role: "teacher" },
      });

      expect(review.viewer).toBe("staff");
      expect(review.student.id).toBe(ids.student);
    }
  });

  it("giáo viên không dạy lớp của học sinh thì bị từ chối", async () => {
    await expect(
      service.getAttemptReview({
        attemptId: ids.attemptId,
        viewer: { id: ids.outsiderTeacher, role: "teacher" },
      }),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("giáo viên mất quyền khi học sinh đã rời lớp", async () => {
    await database
      .update(classEnrollments)
      .set({ leftAt: new Date() })
      .where(eq(classEnrollments.studentId, ids.student));

    await expect(
      service.getAttemptReview({
        attemptId: ids.attemptId,
        viewer: { id: ids.leadTeacher, role: "teacher" },
      }),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("admin xem được mọi bài đã nộp dù công tắc tắt", async () => {
    const review = await service.getAttemptReview({
      attemptId: ids.attemptId,
      viewer: { id: ids.admin, role: "admin" },
    });

    expect(review.viewer).toBe("staff");
  });

  it("nhân viên vẫn không xem được attempt chưa nộp", async () => {
    const inProgress = await seedAttempt({
      quizId: ids.quizId,
      userId: ids.otherStudent,
      status: "in_progress",
    });

    await expect(
      service.getAttemptReview({
        attemptId: inProgress,
        viewer: { id: ids.admin, role: "admin" },
      }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it("nhân viên xem được khi học sinh đang làm lần thi lại", async () => {
    await seedAttempt({
      quizId: ids.quizId,
      userId: ids.student,
      status: "in_progress",
    });

    const review = await service.getAttemptReview({
      attemptId: ids.attemptId,
      viewer: { id: ids.leadTeacher, role: "teacher" },
    });

    expect(review.viewer).toBe("staff");
  });
});

describe("AttemptsService - cờ allowAnswerReview cho giao diện", () => {
  it("danh sách đề và bảng điểm trả đúng trạng thái công tắc", async () => {
    await database.update(quizzes).set({ status: "published" }).where(eq(quizzes.id, ids.quizId));

    const list = await service.listStudentExams(ids.student);
    const result = await service.getAttemptResult(ids.quizId, ids.student);

    expect(list.items[0]?.allowAnswerReview).toBe(true);
    expect(result.allowAnswerReview).toBe(true);

    await database
      .update(quizzes)
      .set({ allowAnswerReview: false })
      .where(eq(quizzes.id, ids.quizId));

    const listOff = await service.listStudentExams(ids.student);

    expect(listOff.items[0]?.allowAnswerReview).toBe(false);
  });
});

describe("AttemptsService.getCertificate - tra cứu công khai", () => {
  it("trả dữ liệu tối thiểu, rút gọn tên và ẩn điểm khi đề không cho xem ngay", async () => {
    await database
      .update(users)
      .set({ fullName: "Nguyễn Thành Công" })
      .where(eq(users.id, ids.student));

    const certificate = await service.getCertificate(ids.attemptId);

    expect(certificate.studentName).toBe("Nguyễn T. Công");
    expect(certificate.certCode).toBe(`CERT-${ids.attemptId.slice(0, 8).toUpperCase()}`);
    expect(certificate.score).toBe("---");

    await database
      .update(quizzes)
      .set({ showScoreImmediately: true })
      .where(eq(quizzes.id, ids.quizId));

    expect((await service.getCertificate(ids.attemptId)).score).toBe("1.00");
  });

  it("từ chối mã không tồn tại hoặc bài chưa nộp", async () => {
    const inProgress = await seedAttempt({
      quizId: ids.quizId,
      userId: ids.otherStudent,
      status: "in_progress",
    });

    for (const attemptId of [inProgress, crypto.randomUUID()]) {
      await expect(service.getCertificate(attemptId)).rejects.toBeInstanceOf(NotFoundError);
    }
  });
});
