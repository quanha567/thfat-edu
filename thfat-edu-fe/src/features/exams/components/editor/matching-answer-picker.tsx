"use client";

import { ChemRenderer } from "@/components/chemistry/chem-renderer";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

import { type TMatchingOption } from "../matching.types";
import { useExamEditorLock } from "./exam-editor-lock";

export type TMatchingAnswerPickerProps = {
  options: TMatchingOption[];
  value?: string | null;
  onChange: (letter: string) => void;
};

const INLINE_CHEM = "inline text-sm [&>div]:inline [&>p]:m-0 [&>p]:inline";

/** One-click picker: a chip per option letter, with the chosen option rendered underneath. */
export function MatchingAnswerPicker({ options, value, onChange }: TMatchingAnswerPickerProps) {
  const { isKeyLocked } = useExamEditorLock();
  const selected = options.find((opt) => opt.letter === value?.toUpperCase());

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <fieldset
        className="m-0 flex items-center gap-1 border-0 p-0"
        aria-label="Chọn phương án ghép"
      >
        {options.map((opt) => {
          const isSelected = opt.letter === selected?.letter;

          return (
            <button
              key={opt.letter}
              type="button"
              aria-pressed={isSelected}
              title={opt.content || `Phương án ${opt.letter}`}
              onClick={() => onChange(opt.letter)}
              disabled={isKeyLocked}
              className={cn(
                "flex size-8 cursor-pointer items-center justify-center rounded-md border text-sm font-bold transition-colors disabled:cursor-not-allowed",
                isSelected
                  ? "border-success-600 bg-success-600 text-white"
                  : "border-border/60 bg-background text-muted-foreground hover:border-primary/50 hover:text-primary",
              )}
            >
              {opt.letter}
            </button>
          );
        })}
      </fieldset>

      <div className="text-muted-foreground flex min-w-0 flex-1 basis-56 items-start gap-1.5 text-sm">
        {selected ? (
          <>
            <Check className="text-success-600 mt-0.5 size-4 shrink-0" />
            {selected.content.trim() ? (
              <span className="text-foreground min-w-0">
                <ChemRenderer content={selected.content} className={INLINE_CHEM} />
              </span>
            ) : (
              <span className="italic">Phương án {selected.letter} chưa có nội dung</span>
            )}
          </>
        ) : (
          <span className="text-warning-700 font-medium">Chưa chọn đáp án</span>
        )}
      </div>
    </div>
  );
}
