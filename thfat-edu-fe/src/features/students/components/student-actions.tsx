"use client";

import { Button } from "@/components/ui/button";
import { ResetPasswordModal } from "@/features/users/components/reset-password-modal";
import { UserDeleteDialog } from "@/features/users/components/user-delete-dialog";
import { UserFormModal } from "@/features/users/components/user-form-modal";
import { useRestoreUser, useToggleActiveUser } from "@/features/users/hooks/use-user-mutations";
import { type TUser } from "@/features/users/types";
import { KeyRound, Lock, Pencil, RotateCcw, Unlock } from "lucide-react";
import { useState } from "react";

type TOpenDialog = "edit" | "password" | "restore" | null;

export function StudentActions({ student }: { student: TUser }) {
  const [openDialog, setOpenDialog] = useState<TOpenDialog>(null);
  const toggleActive = useToggleActiveUser();
  const restore = useRestoreUser();
  const close = () => setOpenDialog(null);

  async function handleRestore() {
    try {
      await restore.mutateAsync({ id: student.id, fullName: student.fullName });
      close();
    } catch {
      // Lỗi đã được hiển thị qua toast trong hook; giữ dialog mở để thử lại.
    }
  }

  if (student.deletedAt) {
    return (
      <>
        <Button
          variant="outline"
          className="min-h-11 gap-1.5"
          onClick={() => setOpenDialog("restore")}
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Khôi phục tài khoản
        </Button>
        <UserDeleteDialog
          isOpen={openDialog === "restore"}
          user={student}
          mode="restore"
          isLoading={restore.isPending}
          onClose={close}
          onConfirm={handleRestore}
        />
      </>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" className="min-h-11 gap-1.5" onClick={() => setOpenDialog("edit")}>
        <Pencil className="size-4" aria-hidden="true" />
        Sửa hồ sơ
      </Button>
      <Button
        variant="outline"
        className="min-h-11 gap-1.5"
        onClick={() => setOpenDialog("password")}
      >
        <KeyRound className="size-4" aria-hidden="true" />
        Đặt lại mật khẩu
      </Button>
      <Button
        variant="outline"
        className="min-h-11 gap-1.5"
        disabled={toggleActive.isPending}
        onClick={() =>
          toggleActive.mutate({
            id: student.id,
            isActive: !student.isActive,
            fullName: student.fullName,
          })
        }
      >
        {student.isActive ? (
          <Lock className="size-4" aria-hidden="true" />
        ) : (
          <Unlock className="size-4" aria-hidden="true" />
        )}
        {student.isActive ? "Khóa tài khoản" : "Mở khóa tài khoản"}
      </Button>

      <UserFormModal isOpen={openDialog === "edit"} user={student} onClose={close} />
      <ResetPasswordModal isOpen={openDialog === "password"} user={student} onClose={close} />
    </div>
  );
}
