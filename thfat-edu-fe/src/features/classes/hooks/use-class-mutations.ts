import { queryKeys } from "@/lib/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { requestClasses } from "../classes-api";
import {
  type TClass,
  type TCreateClassInput,
  type TEnrollStudentInput,
  type TUpdateClassInput,
} from "../types";

/** Đổi lớp ảnh hưởng cả danh sách lớp, chi tiết lớp và cột "Lớp" của danh sách User. */
function useInvalidateClassData() {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.classes.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.schedule.all }),
    ]);
}

export function useCreateClass() {
  const invalidate = useInvalidateClassData();

  return useMutation<TClass, Error, TCreateClassInput>({
    mutationFn: (input) =>
      requestClasses<TClass>({
        method: "POST",
        body: input,
        fallbackMessage: "Không thể tạo lớp học.",
      }),
    onSuccess: (created) => {
      toast.success(`Đã tạo lớp ${created.code}`);
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });
}

export function useUpdateClass() {
  const invalidate = useInvalidateClassData();

  return useMutation<TClass, Error, TUpdateClassInput>({
    mutationFn: ({ id, ...body }) =>
      requestClasses<TClass>({
        path: `/${id}`,
        method: "PATCH",
        body,
        fallbackMessage: "Không thể cập nhật lớp học.",
      }),
    onSuccess: () => {
      toast.success("Đã cập nhật lớp học");
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });
}

export function useCloseClass() {
  const invalidate = useInvalidateClassData();

  return useMutation<TClass, Error, { id: string }>({
    mutationFn: ({ id }) =>
      requestClasses<TClass>({
        path: `/${id}/close`,
        method: "POST",
        fallbackMessage: "Không thể đóng lớp học.",
      }),
    onSuccess: (closed) => {
      toast.success(`Đã đóng lớp ${closed.code}`);
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });
}

export function useDeleteClass() {
  const invalidate = useInvalidateClassData();

  return useMutation<unknown, Error, { id: string }>({
    mutationFn: ({ id }) =>
      requestClasses({
        path: `/${id}`,
        method: "DELETE",
        fallbackMessage: "Không thể xóa lớp học.",
      }),
    onSuccess: () => {
      toast.success("Đã xóa lớp học");
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });
}

export function useEnrollStudent() {
  const invalidate = useInvalidateClassData();

  return useMutation<unknown, Error, TEnrollStudentInput>({
    mutationFn: ({ classId, studentId }) =>
      requestClasses({
        path: `/${classId}/students`,
        method: "POST",
        body: { studentId },
        fallbackMessage: "Không thể xếp học sinh vào lớp.",
      }),
    onSuccess: () => {
      toast.success("Đã xếp học sinh vào lớp");
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });
}

export function useUnenrollStudent() {
  const invalidate = useInvalidateClassData();

  return useMutation<unknown, Error, TEnrollStudentInput>({
    mutationFn: ({ classId, studentId }) =>
      requestClasses({
        path: `/${classId}/students/${studentId}`,
        method: "DELETE",
        fallbackMessage: "Không thể đưa học sinh ra khỏi lớp.",
      }),
    onSuccess: () => {
      toast.success("Đã đưa học sinh ra khỏi lớp");
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });
}
