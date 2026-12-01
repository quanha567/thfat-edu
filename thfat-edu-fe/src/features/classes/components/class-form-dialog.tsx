"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type Nullable } from "@thfat-edu/shared";
import { Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { CLASS_CODE_PATTERN, getDefaultAcademicYear } from "../constants";
import { useCreateClass, useUpdateClass } from "../hooks/use-class-mutations";
import { type TClass } from "../types";

export type TClassFormDialogProps = {
  isOpen: boolean;
  /** Có giá trị thì sửa lớp đó, không thì tạo lớp mới. */
  editing: Nullable<TClass>;
  onClose: () => void;
};

export function ClassFormDialog({ isOpen, editing, onClose }: TClassFormDialogProps) {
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

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (!isValid) return;

    if (editing) {
      await updateMutation.mutateAsync({
        id: editing.id,
        code: code.trim(),
        name: name.trim(),
      });
    } else {
      await createMutation.mutateAsync({
        code: code.trim(),
        name: name.trim(),
        academicYear: yearValue,
      });
    }

    onClose();
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? "Sửa lớp học" : "Tạo lớp học"}</DialogTitle>
          <DialogDescription>
            Lớp học là nhóm học sinh do Thầy Fat dạy, không phải lớp ở trường của học sinh.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="class-code">Mã lớp</Label>
              <Input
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
              id="class-name"
              maxLength={255}
              placeholder="VD: Hóa 12 - Nhóm A"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Hủy
            </Button>
            <Button type="submit" disabled={!isValid || isPending} className="gap-1.5">
              {isPending && <Loader2 className="size-4 animate-spin" />}
              <span>{editing ? "Lưu" : "Tạo lớp"}</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
