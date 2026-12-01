"use client";

import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { useEnrollStudent, useUnenrollStudent } from "@/features/classes/hooks/use-class-mutations";
import { type Nullable } from "@thfat-edu/shared";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";

import { useCreateUser, useUpdateUser } from "../hooks/use-user-mutations";
import {
  type TStudentProfileInput,
  type TTeacherProfileInput,
  type TUser,
  type TUserGender,
  type TUserRole,
} from "../types";
import { UserAccountFields } from "./user-account-fields";
import { UserFormSummary } from "./user-form-summary";
import { UserProfileFields } from "./user-profile-fields";

const HTTPS_URL_PATTERN = /^https:\/\/\S+$/;

export type TUserFormInnerProps = {
  user: Nullable<TUser>;
  onClose: () => void;
};

export function UserFormInner({ user, onClose }: TUserFormInnerProps) {
  const isEdit = Boolean(user);
  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();
  const enrollMutation = useEnrollStudent();
  const unenrollMutation = useUnenrollStudent();

  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [password, setPassword] = useState(isEdit ? "" : "Hocsinh@2026");
  const [role, setRole] = useState<TUserRole>(user?.role ?? "student");
  const [gender, setGender] = useState<Nullable<TUserGender>>(user?.gender ?? null);
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? "");
  const [classId, setClassId] = useState(user?.currentClass?.id ?? "");
  const [isActive, setIsActive] = useState(user?.isActive ?? true);
  const [sendWelcomeEmail, setSendWelcomeEmail] = useState(true);
  const [studentProfile, setStudentProfile] = useState<TStudentProfileInput>(
    user?.studentProfile ?? {},
  );
  const [teacherProfile, setTeacherProfile] = useState<TTeacherProfileInput>(
    user?.teacherProfile ?? {},
  );

  /** Chỉ gọi API xếp lớp khi lớp được chọn khác lớp hiện tại. */
  async function syncClass(target: TUser) {
    const previousClassId = target.currentClass?.id ?? "";

    if (role !== "student" || classId === previousClassId) return;

    if (classId) {
      await enrollMutation.mutateAsync({ classId, studentId: target.id });

      return;
    }

    await unenrollMutation.mutateAsync({ classId: previousClassId, studentId: target.id });
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return toast.error("Vui lòng nhập họ và tên");

    const trimmedAvatar = avatarUrl.trim();

    if (trimmedAvatar && !HTTPS_URL_PATTERN.test(trimmedAvatar)) {
      return toast.error("Ảnh đại diện phải là đường dẫn bắt đầu bằng https://");
    }

    const accountData = { gender, avatarUrl: trimmedAvatar || null };

    const profileData = {
      studentProfile: role === "student" ? studentProfile : null,
      teacherProfile: role === "teacher" ? teacherProfile : null,
    };

    if (!isEdit) {
      if (!email.trim()) return toast.error("Vui lòng nhập địa chỉ email");
      if (!password || password.length < 6) {
        return toast.error("Mật khẩu phải có ít nhất 6 ký tự");
      }

      const created = await createMutation.mutateAsync({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
        sendWelcomeEmail,
        ...accountData,
        ...profileData,
      });

      if (role === "student" && classId) {
        await enrollMutation.mutateAsync({ classId, studentId: created.id });
      }

      onClose();

      return;
    }

    if (user) {
      await updateMutation.mutateAsync({
        id: user.id,
        data: {
          fullName: fullName.trim(),
          role,
          isActive,
          ...accountData,
          ...profileData,
        },
      });
      await syncClass(user);
      onClose();
    }
  };

  const isPending =
    createMutation.isPending ||
    updateMutation.isPending ||
    enrollMutation.isPending ||
    unenrollMutation.isPending;

  function getSubmitButtonText() {
    if (isPending) return "Đang lưu...";
    if (isEdit) return "Lưu thay đổi";

    return "Tạo tài khoản";
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-1">
      {user && <UserFormSummary user={user} />}

      <div className="space-y-6">
        <UserAccountFields
          isEdit={isEdit}
          fullName={fullName}
          onFullNameChange={setFullName}
          email={email}
          onEmailChange={setEmail}
          role={role}
          onRoleChange={setRole}
          isActive={isActive}
          onActiveChange={setIsActive}
          password={password}
          onPasswordChange={setPassword}
          sendWelcomeEmail={sendWelcomeEmail}
          onSendWelcomeEmailChange={setSendWelcomeEmail}
          gender={gender}
          onGenderChange={setGender}
          avatarUrl={avatarUrl}
          onAvatarUrlChange={setAvatarUrl}
        />

        <UserProfileFields
          role={role}
          studentProfile={studentProfile}
          teacherProfile={teacherProfile}
          onStudentProfileChange={(fields) => setStudentProfile((prev) => ({ ...prev, ...fields }))}
          onTeacherProfileChange={(fields) => setTeacherProfile((prev) => ({ ...prev, ...fields }))}
          classId={classId}
          onClassChange={setClassId}
          currentClass={user?.currentClass}
        />
      </div>

      <DialogFooter className="pt-3">
        <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
          Hủy
        </Button>
        <Button type="submit" disabled={isPending}>
          {getSubmitButtonText()}
        </Button>
      </DialogFooter>
    </form>
  );
}
