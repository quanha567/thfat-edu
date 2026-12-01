"use client";

import { cn } from "@/lib/utils";
import { ImagePlus, Loader2 } from "lucide-react";

import {
  CHEM_SNIPPETS,
  MATH_SNIPPETS,
  type TMathSnippet,
} from "../../constants/exam-editor.constants";

export type TExamMarkdownSnippetBarProps = {
  onInsertSnippet: (snippet: TMathSnippet) => void;
  onRequestImage?: () => void;
  isUploadingImage?: boolean;
  className?: string;
};

const BUTTON_CLASS =
  "bg-background text-foreground/80 hover:bg-primary/10 hover:text-primary border-border/60 inline-flex h-7 min-w-8 cursor-pointer items-center justify-center gap-1 rounded-md border px-2 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60";

type TSnippetGroupProps = {
  label: string;
  snippets: TMathSnippet[];
  onInsert: (snippet: TMathSnippet) => void;
};

function SnippetGroup({ label, snippets, onInsert }: TSnippetGroupProps) {
  return (
    <div className="flex flex-wrap items-center gap-1">
      <span className="text-muted-foreground mr-0.5 text-xs font-medium">{label}</span>
      {snippets.map((item) => (
        <button
          key={item.label}
          type="button"
          title={item.title}
          onMouseDown={(e) => {
            e.preventDefault();
            onInsert(item);
          }}
          className={BUTTON_CLASS}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

export function ExamMarkdownSnippetBar({
  onInsertSnippet,
  onRequestImage,
  isUploadingImage = false,
  className,
}: TExamMarkdownSnippetBarProps) {
  return (
    <div
      className={cn(
        "border-border/40 bg-muted/30 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b px-3 py-2",
        className,
      )}
    >
      <SnippetGroup label="Hóa" snippets={CHEM_SNIPPETS} onInsert={onInsertSnippet} />
      <SnippetGroup label="Toán" snippets={MATH_SNIPPETS} onInsert={onInsertSnippet} />

      {onRequestImage ? (
        <button
          type="button"
          disabled={isUploadingImage}
          onMouseDown={(e) => {
            e.preventDefault();
            onRequestImage();
          }}
          className={cn(BUTTON_CLASS, "ml-auto")}
          title="Chèn ảnh tại con trỏ (hoặc dán ảnh trực tiếp vào ô nhập)"
        >
          {isUploadingImage ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <ImagePlus className="size-4" />
          )}
          Ảnh
        </button>
      ) : null}
    </div>
  );
}
