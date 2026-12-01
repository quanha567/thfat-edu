"use client";

import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Plus, Trash2 } from "lucide-react";

import { formatMatchingOption, type TMatchingOption } from "../matching.types";
import { ExamMarkdownEditor } from "./exam-markdown-editor";

export type TSectionEditorMatchingOptionsProps = {
  options: TMatchingOption[];
  title?: string;
  editorMode?: "edit" | "preview";
  onOptionsChange: (updatedRawOptions: string[]) => void;
};

export function SectionEditorMatchingOptions({
  options,
  title = "Cột 2 · Phương án",
  editorMode = "edit",
  onOptionsChange,
}: TSectionEditorMatchingOptionsProps) {
  const isEdit = editorMode === "edit";

  const handleTextChange = (optIndex: number, newText: string) => {
    const updated = options.map((opt, idx) => {
      if (idx !== optIndex) return opt.raw;

      return formatMatchingOption(opt.letter, newText);
    });
    onOptionsChange(updated);
  };

  const handleAddOption = () => {
    const nextLetter = String.fromCharCode(65 + options.length);
    onOptionsChange([...options.map((o) => o.raw), nextLetter]);
  };

  const handleRemoveOption = (optIndex: number) => {
    if (options.length <= 2) return;
    const remaining = options.filter((_, idx) => idx !== optIndex);
    const updated = remaining.map((opt, newIdx) =>
      formatMatchingOption(String.fromCharCode(65 + newIdx), opt.content),
    );
    onOptionsChange(updated);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-foreground text-sm font-semibold">
          {title}
          <span className="text-muted-foreground ml-1.5 font-normal">({options.length})</span>
        </h3>

        {isEdit ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleAddOption}
            className="text-primary hover:bg-primary/10 gap-1.5 text-sm font-semibold"
          >
            <Plus className="size-4" />
            Thêm phương án
          </Button>
        ) : null}
      </div>

      <div className="space-y-2.5">
        {options.map((opt, idx) => (
          <div
            key={opt.letter}
            className="border-border/60 bg-card focus-within:border-primary/50 flex items-start gap-3 rounded-lg border p-3 transition-colors"
          >
            <span className="bg-muted text-foreground flex size-7 shrink-0 items-center justify-center rounded-md text-sm font-bold">
              {opt.letter}
            </span>

            <div className="min-w-0 flex-1">
              <ExamMarkdownEditor
                value={opt.content}
                onChange={(val) => handleTextChange(idx, val)}
                editorMode={editorMode}
                placeholder={`Nội dung phương án ${opt.letter} (ví dụ: Vừa có tính oxi hóa, vừa có tính khử)...`}
                rows={1}
                compact
              />
            </div>

            {isEdit && options.length > 2 ? (
              <TooltipProvider delayDuration={200}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleRemoveOption(idx)}
                      className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive shrink-0"
                      aria-label={`Xóa phương án ${opt.letter}`}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top">Xóa phương án {opt.letter}</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
