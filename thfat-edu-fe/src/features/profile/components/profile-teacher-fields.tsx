"use client";

import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useFormContext } from "react-hook-form";

import type { TProfileFormValues } from "../schemas/profile.schema";
import { ProfileFormSection } from "./profile-form-section";

export function ProfileTeacherFields() {
  const form = useFormContext<TProfileFormValues>();

  return (
    <ProfileFormSection title="Hồ sơ giáo viên">
      <FormField
        control={form.control}
        name="teacherCode"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-sm">Mã giáo viên</FormLabel>
            <FormControl>
              <Input
                placeholder="VD: GV001"
                {...field}
                value={field.value ?? ""}
                onChange={(e) => field.onChange(e.target.value || null)}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="department"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-sm">Khoa / Tổ bộ môn</FormLabel>
            <FormControl>
              <Input
                placeholder="VD: Tổ Tự Nhiên - Hóa Học"
                {...field}
                value={field.value ?? ""}
                onChange={(e) => field.onChange(e.target.value || null)}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="bio"
        render={({ field }) => (
          <FormItem className="sm:col-span-2">
            <FormLabel className="text-sm">Tiểu sử / Giới thiệu</FormLabel>
            <FormControl>
              <Textarea
                rows={3}
                placeholder="Giới thiệu chuyên môn ngắn..."
                {...field}
                value={field.value ?? ""}
                onChange={(e) => field.onChange(e.target.value || null)}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </ProfileFormSection>
  );
}
