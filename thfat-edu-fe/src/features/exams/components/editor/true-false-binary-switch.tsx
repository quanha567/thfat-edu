"use client";

import { cn } from "@/lib/utils";
import { Check, X } from "lucide-react";

import { useExamEditorLock } from "./exam-editor-lock";

export type TTrueFalseBinarySwitchProps = {
  isTrue: boolean;
  onChange: (value: "Đúng" | "Sai") => void;
  className?: string;
};

export function TrueFalseBinarySwitch({
  isTrue,
  onChange,
  className,
}: TTrueFalseBinarySwitchProps) {
  const { isKeyLocked } = useExamEditorLock();

  return (
    <div
      className={cn(
        "flex shrink-0 items-center rounded-lg border border-border/60 bg-muted/60 p-0.5 shadow-2xs",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onChange("Đúng")}
        disabled={isKeyLocked}
        className={cn(
          "flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer",
          isTrue
            ? "bg-success-500/20 font-bold text-success-700 shadow-2xs "
            : "text-muted-foreground hover:text-foreground hover:bg-background/40",
        )}
      >
        <Check className="size-3" />
        Đúng
      </button>

      <button
        type="button"
        onClick={() => onChange("Sai")}
        disabled={isKeyLocked}
        className={cn(
          "flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer",
          !isTrue
            ? "bg-error-500/20 font-bold text-error-700 shadow-2xs "
            : "text-muted-foreground hover:text-foreground hover:bg-background/40",
        )}
      >
        <X className="size-3" />
        Sai
      </button>
    </div>
  );
}
