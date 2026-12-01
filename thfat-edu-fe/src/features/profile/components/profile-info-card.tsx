"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { TAuthUser } from "@/features/auth/types";
import { formatAcademicYear } from "@/features/classes/constants";
import { useState, type ReactNode } from "react";

import { useSendResetPasswordEmail } from "../hooks/use-send-reset-password-email";
import { AvatarUpload } from "./avatar-upload";

type TProfileInfoCardProps = {
  user: TAuthUser;
};

type TInfoRowProps = {
  label: string;
  children: ReactNode;
};

function InfoRow({ label, children }: TInfoRowProps) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-muted-foreground text-xs">{label}</dt>
      <dd className="text-foreground text-sm break-words">{children}</dd>
    </div>
  );
}

function RoleBadge({ role }: { role: TAuthUser["role"] }) {
  if (role === "admin") {
    return (
      <Badge
        variant="outline"
        className="border-primary-200/80 bg-primary-50 text-primary-700 text-xxs font-semibold tracking-wide"
      >
        Admin
      </Badge>
    );
  }

  if (role === "teacher") {
    return (
      <Badge
        variant="outline"
        className="border-primary-200/80 bg-primary-50 text-primary-700 text-xxs font-semibold tracking-wide"
      >
        Giáo viên
      </Badge>
    );
  }

  return (
    <Badge
      variant="outline"
      className="border-muted bg-muted text-muted-foreground text-xxs font-semibold tracking-wide"
    >
      Học viên
    </Badge>
  );
}

export function ProfileInfoCard({ user }: TProfileInfoCardProps) {
  const resetPasswordMutation = useSendResetPasswordEmail({ email: user.email });
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user.avatarUrl ?? null);

  const userInitials = user.fullName
    .split(" ")
    .slice(-2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <Card className="h-fit">
      <CardContent className="flex flex-col items-center gap-5 p-6">
        {/* Avatar with upload */}
        <div className="ring-primary-500/20 relative flex shrink-0 items-center justify-center rounded-full shadow-md ring-4">
          <AvatarUpload
            currentAvatarUrl={avatarUrl}
            userInitials={userInitials}
            onUploadSuccess={setAvatarUrl}
          />
        </div>

        {/* Name + Role badge */}
        <div className="flex flex-col items-center gap-1.5 text-center">
          <span className="text-foreground text-lg leading-tight font-bold">{user.fullName}</span>
          <RoleBadge role={user.role} />
        </div>

        <Separator />

        {/* Info rows */}
        <dl className="flex w-full flex-col gap-3">
          <InfoRow label="Email">{user.email}</InfoRow>
          {user.role === "student" && (
            <>
              <InfoRow label="Mã học sinh">
                {user.studentProfile?.studentCode ? (
                  <span className="font-mono text-xs tracking-wide">
                    {user.studentProfile.studentCode}
                  </span>
                ) : (
                  <span className="text-muted-foreground">Chưa có mã</span>
                )}
              </InfoRow>
              <InfoRow label="Lớp học">
                {user.currentClass ? (
                  <>
                    <span className="font-medium">{user.currentClass.name}</span>
                    <span className="text-muted-foreground block text-xs">
                      Mã lớp {user.currentClass.code} · Năm học{" "}
                      {formatAcademicYear(user.currentClass.academicYear)}
                    </span>
                  </>
                ) : (
                  <span className="text-muted-foreground">Chưa xếp lớp</span>
                )}
              </InfoRow>
            </>
          )}
        </dl>

        <Separator />

        {/* Security section */}
        <div className="flex w-full flex-col gap-2">
          <p className="text-foreground text-xs font-semibold tracking-wider uppercase">Bảo mật</p>
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            disabled={resetPasswordMutation.isPending}
            onClick={() => resetPasswordMutation.mutate()}
          >
            {resetPasswordMutation.isPending ? "Đang gửi..." : "Gửi email đổi mật khẩu"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
