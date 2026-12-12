"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { Maybe, Nullable } from "@thfat-edu/shared";
import { useState } from "react";

export type TUserAvatarSize = "sm" | "default" | "md" | "lg" | "xl" | "2xl";

export type TUserGender = "male" | "female" | "other";

export type TUserAvatarProps = {
  /** Ảnh người dùng đã tải lên. */
  src?: Maybe<Nullable<string>>;
  /** Tên dùng cho nhãn đọc màn hình và chữ cái đầu. */
  name?: Maybe<Nullable<string>>;
  gender?: Maybe<Nullable<TUserGender>>;
  size?: TUserAvatarSize;
  className?: string;
  /** Tuỳ chỉnh cỡ chữ của avatar chữ (podium dùng cỡ lớn hơn). */
  fallbackClassName?: string;
};

const SIZE_CLASSES: Record<TUserAvatarSize, string> = {
  sm: "size-6 text-xs",
  default: "size-8 text-xs",
  md: "size-9 text-xs",
  lg: "size-10 text-sm",
  xl: "size-12 text-base",
  "2xl": "size-16 text-lg",
};

const DEFAULT_BOY_AVATARS = [
  "/images/avatars/avatar-boy-1.jpg",
  "/images/avatars/avatar-boy-2.jpg",
] as const;

const DEFAULT_GIRL_AVATARS = [
  "/images/avatars/avatar-girl-1.jpg",
  "/images/avatars/avatar-girl-2.jpg",
] as const;

function hashString(value: string): number {
  let hash = 0;
  for (const char of value) {
    hash = (hash << 5) - hash + char.charCodeAt(0);
    hash |= 0;
  }

  return Math.abs(hash);
}

/** Ảnh mặc định theo giới tính, chọn ổn định theo tên; "other" hoặc chưa khai báo thì không có. */
export function getDefaultAvatar(
  gender: Maybe<Nullable<TUserGender>>,
  name?: Maybe<Nullable<string>>,
): string | null {
  if (gender !== "male" && gender !== "female") return null;

  const pool = gender === "male" ? DEFAULT_BOY_AVATARS : DEFAULT_GIRL_AVATARS;

  return pool[hashString(name?.trim() ?? "") % pool.length] ?? null;
}

export function getInitials(name: Maybe<Nullable<string>>): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  const first = parts.length > 1 ? (parts[0]?.[0] ?? "") : "";
  const last = parts.at(-1)?.[0] ?? "";

  return (first + last).toUpperCase() || "?";
}

/**
 * Avatar duy nhất cho mọi người dùng. Thứ tự ưu tiên: ảnh đã tải lên → ảnh mặc định theo giới tính
 * → chữ cái đầu của tên. Ảnh lỗi hoặc không tải được sẽ rơi xuống bước tiếp theo.
 */
export function UserAvatar({
  src,
  name,
  gender,
  size = "default",
  className,
  fallbackClassName,
}: TUserAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<Nullable<string>>(null);
  const uploadedSrc = src && src !== failedSrc ? src : null;
  const imageSrc = uploadedSrc ?? getDefaultAvatar(gender, name);
  const label = name?.trim() || undefined;

  return (
    <Avatar
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(SIZE_CLASSES[size], className)}
    >
      {imageSrc && (
        <AvatarImage
          key={imageSrc}
          src={imageSrc}
          alt=""
          onLoadingStatusChange={(status) => {
            if (status === "error" && uploadedSrc) setFailedSrc(uploadedSrc);
          }}
        />
      )}
      <AvatarFallback
        aria-hidden
        className={cn("bg-primary-100 text-primary-700 font-semibold", fallbackClassName)}
      >
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
