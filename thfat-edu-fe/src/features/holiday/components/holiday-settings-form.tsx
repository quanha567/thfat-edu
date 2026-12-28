"use client";

import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { FormActionBar } from "@/features/settings/components/form-action-bar";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, FormProvider, useForm } from "react-hook-form";

import { HOLIDAY_THEME_IDS } from "../constants/holiday.constants";
import { useHolidaySettings } from "../hooks/use-holiday-settings";
import { useUpdateHolidaySettings } from "../hooks/use-update-holiday-settings";
import {
  holidaySettingsSchema,
  toFormValues,
  toUpdateInput,
  type THolidayFormValues,
} from "../schemas/holiday-settings.schema";
import { HolidayThemeCard } from "./holiday-theme-card";

export function HolidaySettingsForm() {
  const { data: settings, isLoading, error } = useHolidaySettings();
  const updateMutation = useUpdateHolidaySettings();
  const form = useForm<THolidayFormValues>({
    resolver: zodResolver(holidaySettingsSchema),
    defaultValues: toFormValues(undefined),
    // Đổ lịch đã lưu vào form mỗi khi dữ liệu server thay đổi.
    values: settings ? toFormValues(settings) : undefined,
  });
  if (isLoading) return <Skeleton className="h-72 w-full rounded-xl" />;

  // Không hiện form trống khi tải lỗi: bấm lưu sẽ xóa mất lịch đang có.
  if (error) return <p className="text-destructive text-sm">{error.message}</p>;

  return (
    <FormProvider {...form}>
      <form
        onSubmit={form.handleSubmit((values) => updateMutation.mutate(toUpdateInput(values)))}
        className="space-y-6 pb-12"
      >
        <div className="border-border/80 bg-card flex items-center justify-between gap-4 rounded-xl border p-4">
          <div className="space-y-0.5">
            <Label htmlFor="holiday-enabled">Bật chủ đề lễ hội</Label>
            <p className="text-muted-foreground text-xs">
              Tắt để đưa website về giao diện thường ngay, dù đang trong lịch.
            </p>
          </div>
          <Controller
            control={form.control}
            name="enabled"
            render={({ field }) => (
              <Switch id="holiday-enabled" checked={field.value} onCheckedChange={field.onChange} />
            )}
          />
        </div>

        {HOLIDAY_THEME_IDS.map((themeId) => (
          <HolidayThemeCard key={themeId} themeId={themeId} />
        ))}

        <FormActionBar
          meta={settings}
          isDirty={form.formState.isDirty}
          isPending={updateMutation.isPending}
          onReset={() => form.reset(toFormValues(settings))}
        />
      </form>
    </FormProvider>
  );
}
