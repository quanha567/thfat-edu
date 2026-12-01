import { queryKeys } from "@/lib/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { requestClasses } from "../classes-api";
import {
  type TClassTeacher,
  type TClassTeacherRole,
  type TSessionInput,
  type TSessionMutationResponse,
} from "../types";

/** Đổi giáo viên hoặc buổi học ảnh hưởng chi tiết lớp và lịch học cá nhân. */
function useInvalidateScheduleData() {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.classes.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.schedule.all }),
    ]);
}

function notifySaved({ warnings, message }: { warnings: string[]; message: string }) {
  toast.success(message);

  for (const warning of warnings) {
    toast.warning(warning);
  }
}

export function useAssignTeacher() {
  const invalidate = useInvalidateScheduleData();

  return useMutation<
    TClassTeacher[],
    Error,
    { classId: string; teacherId: string; role: TClassTeacherRole }
  >({
    mutationFn: ({ classId, ...body }) =>
      requestClasses<TClassTeacher[]>({
        path: `/${classId}/teachers`,
        method: "POST",
        body,
        fallbackMessage: "Không thể gán giáo viên.",
      }),
    onSuccess: () => {
      toast.success("Đã cập nhật giáo viên của lớp");
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });
}

export function useRemoveTeacher() {
  const invalidate = useInvalidateScheduleData();

  return useMutation<unknown, Error, { classId: string; teacherId: string }>({
    mutationFn: ({ classId, teacherId }) =>
      requestClasses({
        path: `/${classId}/teachers/${teacherId}`,
        method: "DELETE",
        fallbackMessage: "Không thể gỡ giáo viên.",
      }),
    onSuccess: () => {
      toast.success("Đã gỡ giáo viên khỏi lớp");
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });
}

export function useSaveSession() {
  const invalidate = useInvalidateScheduleData();

  return useMutation<
    TSessionMutationResponse,
    Error,
    { classId: string; sessionId?: string; data: TSessionInput }
  >({
    mutationFn: ({ classId, sessionId, data }) =>
      requestClasses<TSessionMutationResponse>({
        path: sessionId ? `/${classId}/sessions/${sessionId}` : `/${classId}/sessions`,
        method: sessionId ? "PATCH" : "POST",
        body: data,
        fallbackMessage: "Không thể lưu buổi học.",
      }),
    onSuccess: ({ warnings }) => {
      notifySaved({ warnings, message: "Đã lưu buổi học" });
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });
}

export function useDeleteSession() {
  const invalidate = useInvalidateScheduleData();

  return useMutation<unknown, Error, { classId: string; sessionId: string }>({
    mutationFn: ({ classId, sessionId }) =>
      requestClasses({
        path: `/${classId}/sessions/${sessionId}`,
        method: "DELETE",
        fallbackMessage: "Không thể xóa buổi học.",
      }),
    onSuccess: () => {
      toast.success("Đã xóa buổi học");
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });
}
