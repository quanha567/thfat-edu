"use client";

import { ChemRenderer } from "@/components/chemistry/chem-renderer";
import { cn } from "@/lib/utils";

export type TExamMarkdownInlinePreviewProps = {
  value: string;
  className?: string;
};

const SPECIAL_SYNTAX = /\$|\\[a-zA-Z]|!\[|\*\*|\n/;

/** Live render under a field, shown only when the text actually contains formulas or markdown. */
export function ExamMarkdownInlinePreview({ value, className }: TExamMarkdownInlinePreviewProps) {
  if (!SPECIAL_SYNTAX.test(value)) return null;

  return (
    <div
      className={cn(
        "border-primary/25 bg-primary/5 rounded-md border border-dashed px-3 py-2",
        className,
      )}
    >
      <span className="text-primary mb-0.5 block text-xs font-semibold">Hiển thị</span>
      <ChemRenderer content={value} className="text-sm" />
    </div>
  );
}
