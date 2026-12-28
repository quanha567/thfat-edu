// @vitest-environment jsdom
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { type TQuizDetail } from "../../types";
import { ExamEditorContainer } from "./exam-editor-container";

const mocks = vi.hoisted(() => ({
  role: "admin",
  save: vi.fn<(input: unknown) => Promise<unknown>>(),
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn<() => void>() }) }));
vi.mock("@/features/auth/hooks/use-auth-user", () => ({
  useAuthUser: () => ({ data: { role: mocks.role } }),
}));
vi.mock("../../hooks/use-update-exam", () => ({
  useUpdateExam: () => ({ mutateAsync: mocks.save, isPending: false }),
}));
vi.mock("../../hooks/use-auto-solve-question", () => ({
  useAutoSolveQuestion: () => ({ solvingKey: null, handleAutoSolveQuestion: vi.fn<() => void>() }),
}));

const EXAM: TQuizDetail = {
  id: "quiz-1",
  title: "Đề thử",
  durationMinutes: 50,
  totalPoints: "150.00",
  status: "published",
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
  hasAttempts: true,
  submittedAttemptCount: 3,
  sections: [
    {
      id: "sec-1",
      sectionType: "true_false",
      title: "Phần I",
      orderIndex: 0,
      questions: [
        {
          id: "q-1",
          orderIndex: 0,
          contextContent: "Ngữ cảnh",
          subItems: [
            {
              id: "s-1",
              orderIndex: 0,
              label: "a",
              content: "Ý a",
              correctAnswer: "Đúng",
              points: "1.50",
            },
          ],
        },
      ],
    },
  ],
};

function renderEditor(exam: TQuizDetail = EXAM) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <TooltipProvider>
        <ExamEditorContainer exam={exam} />
      </TooltipProvider>
    </QueryClientProvider>,
  );
}

function save() {
  const [button] = screen.getAllByRole("button", { name: /lưu/i });

  if (button) {
    fireEvent.click(button);
  }
}

describe("trình sửa đề khi đã có học sinh làm bài", () => {
  afterEach(cleanup);

  beforeEach(() => {
    mocks.role = "admin";
    mocks.save.mockReset().mockResolvedValue(EXAM);
    Element.prototype.scrollIntoView = vi.fn<() => void>();
  });

  it("ẩn nút thêm, xoá, nhân bản câu hỏi", () => {
    renderEditor();

    expect(screen.queryByRole("button", { name: "Nhân bản câu hỏi" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Xóa câu hỏi" })).toBeNull();
    expect(screen.queryByRole("button", { name: /Thêm câu hỏi mới/ })).toBeNull();
  });

  it("giáo viên không đổi được đáp án", () => {
    mocks.role = "teacher";
    renderEditor();

    expect(screen.getByRole("button", { name: "Sai" })).toHaveProperty("disabled", true);
  });

  it("admin đổi đáp án phải xác nhận chấm lại rồi mới lưu", async () => {
    renderEditor();
    fireEvent.click(screen.getByRole("button", { name: "Sai" }));
    save();

    expect(await screen.findByText("Sẽ chấm lại 3 bài đã nộp")).toBeDefined();
    expect(mocks.save).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Lưu và chấm lại" }));

    await vi.waitFor(() => expect(mocks.save).toHaveBeenCalledOnce());
  });

  it("đề chưa có bài làm vẫn thêm được câu hỏi", () => {
    renderEditor({ ...EXAM, hasAttempts: false, submittedAttemptCount: 0 });

    expect(screen.getByRole("button", { name: /Thêm câu hỏi mới/ })).toBeDefined();
  });
});
