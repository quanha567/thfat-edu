"use client";

import { PageHero } from "@/components/layout";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthUser } from "@/features/auth/hooks/use-auth-user";
import { ProfileEditForm } from "@/features/profile/components/profile-edit-form";
import { ProfileInfoCard } from "@/features/profile/components/profile-info-card";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function ProfileClient() {
  const { data: user, isLoading } = useAuthUser();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="app-container pt-32 pb-10">
        <div className="mb-6">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="mt-1.5 h-4 w-72" />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
          <Skeleton className="h-96 rounded-xl" />
          <Skeleton className="h-96 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <>
      <PageHero
        title="Thông tin cá nhân"
        description="Quản lý thông tin hồ sơ và bảo mật tài khoản của bạn."
      />

      <div className="app-container grid grid-cols-1 gap-6 py-8 lg:grid-cols-[280px_1fr]">
        <ProfileInfoCard user={user} />
        <ProfileEditForm user={user} />
      </div>
    </>
  );
}
