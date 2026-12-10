"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type Nullable } from "@thfat-edu/shared";
import { Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { CLASS_CODE_PATTERN, getDefaultAcademicYear } from "../constants";
import { useCreateClass, useUpdateClass } from "../hooks/use-class-mutations";
import { type TClass } from "../types";

export type TClassInfoFormProps = {
  /** Có giá trị thì sửa lớp đó, không thì tạo lớp mới. */
  editing: Nullable<TClass>;
  /** Gọi sau khi tạo lớp thành công. */
  onCreated: () => void;
  onCancel: () => void;
};

export function ClassInfoForm({ editing, onCreated, onCancel }: TClassInfoFormProps) {
  const [code, setCode] = useState(editing?.code ?? "");
  const [name, setName] = useState(editing?.name ?? "");
  const [academicYear, setAcademicYear] = useState(
    String(editing?.academicYear ?? getDefaultAcademicYear()),
  );

  const createMutation = useCreateClass();
  const updateMutation = useUpdateClass();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const yearValue = Number(academicYear);
  const isCodeValid = CLASS_CODE_PATTERN.test(code.trim());
  const isYearValid = Number.isInteger(yearValue) && yearValue >= 2000 && yearValue <= 2100;
  const isValid = isCodeValid && name.trim().length > 0 && (editing ? true : isYearValid);
  const isDirty = !editing || code.trim() !== editing.code || name.trim() !== editing.name;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (!isValid) return;

    if (editing) {
      await updateMutation.mutateAsync({
        id: editing.id,
        code: code.trim(),
        name: name.trim(),
      });

      return;
    }

    await createMutation.mutateAsync({
      code: code.trim(),
      name: name.trim(),
      academicYear: yearValue,
    });
    onCreated();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="class-code">Mã lớp</Label>
          <Input
            className="h-11"
            id="class-code"
            placeholder="VD: 12A, TD1"
            maxLength={20}
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
          />
          {code && !isCodeValid && (
            <p className="text-destructive text-xs">Chỉ gồm chữ và số, tối đa 20 ký tự.</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="class-year">Năm học (năm bắt đầu)</Label>
          <Input
            className="h-11"
            id="class-year"
            type="number"
            disabled={Boolean(editing)}
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="class-name">Tên lớp</Label>
        <Input
          className="h-11"
          id="class-name"
          maxLength={255}
          placeholder="VD: Hóa 12 - Nhóm A"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div className="flex justify-end gap-2">
        {!editing && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="h-11 flex-1 sm:flex-none"
          >
            Hủy
          </Button>
        )}
        <Button
          type="submit"
          disabled={!isValid || !isDirty || isPending}
          className="h-11 flex-1 gap-1.5 sm:flex-none"
        >
          {isPending && <Loader2 className="size-4 animate-spin" />}
          <span>{editing ? "Lưu thay đổi" : "Tạo lớp"}</span>
        </Button>
      </div>
    </form>
  );
}
