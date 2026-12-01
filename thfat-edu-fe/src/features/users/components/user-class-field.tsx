"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatAcademicYear } from "@/features/classes/constants";
import { useClasses } from "@/features/classes/hooks/use-classes";

import { type TCurrentClass } from "../types";

const NO_CLASS = "none";

export type TUserClassFieldProps = {
  /** Id lớp được chọn; chuỗi rỗng nghĩa là chưa xếp lớp. */
  value: string;
  onChange: (classId: string) => void;
  /** Lớp hiện tại của học sinh, luôn có trong danh sách dù lớp đã đóng. */
  currentClass?: TCurrentClass | null;
};

export function UserClassField({ value, onChange, currentClass }: TUserClassFieldProps) {
  const { data } = useClasses({ status: "active", limit: 100 });

  const options = (data?.items ?? []).map((item) => ({
    id: item.id,
    label: `${item.code} · ${item.name} (${formatAcademicYear(item.academicYear)})`,
  }));

  if (currentClass && !options.some((option) => option.id === currentClass.id)) {
    options.unshift({
      id: currentClass.id,
      label: `${currentClass.code} · ${currentClass.name} (${formatAcademicYear(currentClass.academicYear)})`,
    });
  }

  return (
    <div className="space-y-1.5 sm:col-span-2">
      <Label className="text-xs">Lớp học</Label>
      <Select
        value={value || NO_CLASS}
        onValueChange={(val) => onChange(val === NO_CLASS ? "" : val)}
      >
        <SelectTrigger className="w-full text-sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NO_CLASS}>Chưa xếp lớp</SelectItem>
          {options.map((option) => (
            <SelectItem key={option.id} value={option.id}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="text-muted-foreground text-xs">
        Đổi lớp sẽ chuyển học sinh, lịch sử xếp lớp được giữ lại.
      </p>
    </div>
  );
}
