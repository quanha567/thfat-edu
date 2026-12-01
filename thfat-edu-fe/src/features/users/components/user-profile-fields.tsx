import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import {
  type TCurrentClass,
  type TStudentProfileInput,
  type TTeacherProfileInput,
  type TUserRole,
} from "../types";
import { UserClassField } from "./user-class-field";
import { UserFormSection } from "./user-form-section";

export type TUserProfileFieldsProps = {
  role: TUserRole;
  studentProfile: TStudentProfileInput;
  teacherProfile: TTeacherProfileInput;
  onStudentProfileChange: (fields: Partial<TStudentProfileInput>) => void;
  onTeacherProfileChange: (fields: Partial<TTeacherProfileInput>) => void;
  classId: string;
  onClassChange: (classId: string) => void;
  currentClass?: TCurrentClass | null;
};

export function UserProfileFields({
  role,
  studentProfile,
  teacherProfile,
  onStudentProfileChange,
  onTeacherProfileChange,
  classId,
  onClassChange,
  currentClass,
}: TUserProfileFieldsProps) {
  if (role === "admin") {
    return (
      <p className="bg-muted/40 text-muted-foreground rounded-lg p-3 text-xs">
        Vai trò Quản trị viên không yêu cầu bổ sung hồ sơ học tập hay giảng dạy.
      </p>
    );
  }

  if (role === "teacher") {
    return (
      <UserFormSection title="Hồ sơ giáo viên">
        <div className="space-y-1.5">
          <Label htmlFor="teacherCode" className="text-xs">
            Mã giáo viên
          </Label>
          <Input
            id="teacherCode"
            placeholder="VD: GV001"
            value={teacherProfile.teacherCode ?? ""}
            onChange={(e) => onTeacherProfileChange({ teacherCode: e.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="department" className="text-xs">
            Khoa / Tổ bộ môn
          </Label>
          <Input
            id="department"
            placeholder="VD: Tổ Tự Nhiên - Hóa Học"
            value={teacherProfile.department ?? ""}
            onChange={(e) => onTeacherProfileChange({ department: e.target.value })}
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="bio" className="text-xs">
            Tiểu sử / Giới thiệu
          </Label>
          <Textarea
            id="bio"
            rows={2}
            placeholder="Giới thiệu chuyên môn ngắn..."
            value={teacherProfile.bio ?? ""}
            onChange={(e) => onTeacherProfileChange({ bio: e.target.value })}
          />
        </div>
      </UserFormSection>
    );
  }

  return (
    <UserFormSection title="Hồ sơ học sinh">
      <UserClassField value={classId} onChange={onClassChange} currentClass={currentClass} />
      <div className="space-y-1.5">
        <Label htmlFor="grade" className="text-xs">
          Khối
        </Label>
        <Input
          id="grade"
          placeholder="VD: Lớp 12"
          value={studentProfile.grade ?? ""}
          onChange={(e) => onStudentProfileChange({ grade: e.target.value })}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="schoolName" className="text-xs">
          Trường học
        </Label>
        <Input
          id="schoolName"
          placeholder="VD: THPT Chuyên..."
          value={studentProfile.schoolName ?? ""}
          onChange={(e) => onStudentProfileChange({ schoolName: e.target.value })}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="dateOfBirth" className="text-xs">
          Ngày sinh
        </Label>
        <Input
          id="dateOfBirth"
          type="date"
          value={studentProfile.dateOfBirth ?? ""}
          onChange={(e) => onStudentProfileChange({ dateOfBirth: e.target.value })}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="parentPhone" className="text-xs">
          Số điện thoại phụ huynh
        </Label>
        <Input
          id="parentPhone"
          placeholder="VD: 0912345678"
          value={studentProfile.parentPhone ?? ""}
          onChange={(e) => onStudentProfileChange({ parentPhone: e.target.value })}
        />
      </div>
    </UserFormSection>
  );
}
