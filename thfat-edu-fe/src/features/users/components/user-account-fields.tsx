"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { type Nullable } from "@thfat-edu/shared";
import { Sparkles } from "lucide-react";

import { USER_GENDER_LABELS, USER_ROLE_LABELS } from "../constants";
import { type TUserGender, type TUserRole } from "../types";
import { UserFormSection } from "./user-form-section";

const GENDER_UNSET = "unset";

export type TUserAccountFieldsProps = {
  isEdit: boolean;
  fullName: string;
  onFullNameChange: (val: string) => void;
  email: string;
  onEmailChange: (val: string) => void;
  gender: Nullable<TUserGender>;
  onGenderChange: (val: Nullable<TUserGender>) => void;
  avatarUrl: string;
  onAvatarUrlChange: (val: string) => void;
  role: TUserRole;
  onRoleChange: (val: TUserRole) => void;
  isActive: boolean;
  onActiveChange: (val: boolean) => void;
  password: string;
  onPasswordChange: (val: string) => void;
  sendWelcomeEmail: boolean;
  onSendWelcomeEmailChange: (val: boolean) => void;
};

export function UserAccountFields({
  isEdit,
  fullName,
  onFullNameChange,
  email,
  onEmailChange,
  gender,
  onGenderChange,
  avatarUrl,
  onAvatarUrlChange,
  role,
  onRoleChange,
  isActive,
  onActiveChange,
  password,
  onPasswordChange,
  sendWelcomeEmail,
  onSendWelcomeEmailChange,
}: TUserAccountFieldsProps) {
  return (
    <UserFormSection title="Tài khoản">
      <div className="space-y-1.5">
        <Label htmlFor="user-fullName" className="text-xs">
          Họ và tên *
        </Label>
        <Input
          id="user-fullName"
          placeholder="VD: Nguyễn Văn An"
          value={fullName}
          onChange={(e) => onFullNameChange(e.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="user-email" className="text-xs">
          Email *
        </Label>
        <Input
          id="user-email"
          type="email"
          disabled={isEdit}
          placeholder="VD: an.nv@thfat.edu.vn"
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs">Vai trò</Label>
        <Select value={role} onValueChange={(val) => onRoleChange(val as TUserRole)}>
          <SelectTrigger className="w-full text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="student">{USER_ROLE_LABELS.student}</SelectItem>
            <SelectItem value="teacher">{USER_ROLE_LABELS.teacher}</SelectItem>
            <SelectItem value="admin">{USER_ROLE_LABELS.admin}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs">Giới tính</Label>
        <Select
          value={gender ?? GENDER_UNSET}
          onValueChange={(val) =>
            onGenderChange(val === GENDER_UNSET ? null : (val as TUserGender))
          }
        >
          <SelectTrigger className="w-full text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={GENDER_UNSET}>Chưa chọn</SelectItem>
            <SelectItem value="male">{USER_GENDER_LABELS.male}</SelectItem>
            <SelectItem value="female">{USER_GENDER_LABELS.female}</SelectItem>
            <SelectItem value="other">{USER_GENDER_LABELS.other}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor="user-avatar" className="text-xs">
          Ảnh đại diện (đường dẫn https)
        </Label>
        <Input
          id="user-avatar"
          type="url"
          placeholder="https://..."
          value={avatarUrl}
          onChange={(e) => onAvatarUrlChange(e.target.value)}
        />
      </div>

      {isEdit ? (
        <div className="flex items-center justify-between sm:col-span-2">
          <div>
            <Label htmlFor="user-active" className="text-sm">
              Kích hoạt tài khoản
            </Label>
            <p className="text-muted-foreground text-xs">
              Tắt để khóa, người dùng không đăng nhập được.
            </p>
          </div>
          <Switch id="user-active" checked={isActive} onCheckedChange={onActiveChange} />
        </div>
      ) : (
        <div className="space-y-1.5 sm:col-span-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="user-pass" className="text-xs">
              Mật khẩu ban đầu *
            </Label>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onPasswordChange(`Hocsinh@${Math.floor(1000 + Math.random() * 9000)}`)}
              className="text-primary h-6 px-1.5 text-xs"
            >
              <Sparkles className="mr-1 h-3 w-3" />
              Sinh
            </Button>
          </div>
          <Input
            id="user-pass"
            type="text"
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
          />
          <div className="flex items-center space-x-2 pt-1">
            <Checkbox
              id="sendWelcome"
              checked={sendWelcomeEmail}
              onCheckedChange={(checked) => onSendWelcomeEmailChange(Boolean(checked))}
            />
            <Label htmlFor="sendWelcome" className="text-xs font-normal text-neutral-600">
              Gửi email chào mừng kèm nút đặt mật khẩu (không chứa mật khẩu)
            </Label>
          </div>
        </div>
      )}
    </UserFormSection>
  );
}
