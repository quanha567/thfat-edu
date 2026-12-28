"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";

import {
  HOLIDAY_THEMES,
  PREVIEW_GREETING_PARAM,
  PREVIEW_THEME_PARAM,
} from "../constants/holiday.constants";
import { type THolidayFormValues } from "../schemas/holiday-settings.schema";
import { type THolidayThemeId } from "../types/holiday.types";

export function HolidayThemeCard({ themeId }: { themeId: THolidayThemeId }) {
  const theme = HOLIDAY_THEMES[themeId];
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<THolidayFormValues>();
  const greeting = useWatch({ control, name: `themes.${themeId}.greeting` });
  const fieldErrors = errors.themes?.[themeId];

  const previewQuery = new URLSearchParams({
    [PREVIEW_THEME_PARAM]: themeId,
    [PREVIEW_GREETING_PARAM]: greeting,
  });

  const dateFields = [
    { name: "startDate", label: "Ngày bắt đầu" },
    { name: "endDate", label: "Ngày kết thúc" },
  ] as const;

  return (
    <Card className="border-border/80 shadow-xs">
      <CardHeader className="border-border/40 border-b pb-4">
        <CardTitle className="text-base font-semibold">{theme.name}</CardTitle>
        <CardDescription>Để trống cả hai ngày nếu chưa muốn đặt lịch</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5 pt-6">
        <div className="grid gap-4 sm:grid-cols-2">
          {dateFields.map((field) => (
            <div key={field.name} className="space-y-1.5">
              <Label htmlFor={`${themeId}-${field.name}`}>{field.label}</Label>
              <Input
                id={`${themeId}-${field.name}`}
                type="date"
                aria-invalid={Boolean(fieldErrors?.[field.name])}
                {...register(`themes.${themeId}.${field.name}`)}
              />
              {fieldErrors?.[field.name] && (
                <p className="text-destructive text-xs">{fieldErrors[field.name]?.message}</p>
              )}
            </div>
          ))}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${themeId}-greeting`}>Lời chúc</Label>
          <Input
            id={`${themeId}-greeting`}
            placeholder={theme.defaultGreeting}
            {...register(`themes.${themeId}.greeting`)}
          />
          {fieldErrors?.greeting ? (
            <p className="text-destructive text-xs">{fieldErrors.greeting.message}</p>
          ) : (
            <p className="text-muted-foreground text-xs">Để trống thì dùng câu mặc định.</p>
          )}
        </div>

        <Button asChild variant="outline" size="sm">
          <a href={`/?${previewQuery}`} target="_blank" rel="noopener">
            <Eye className="size-4" aria-hidden="true" />
            Xem trước
          </a>
        </Button>
      </CardContent>
    </Card>
  );
}
