"use client";

import { ChemRenderer } from "@/components/chemistry/chem-renderer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ArrowRight, Plus, Trash2 } from "lucide-react";

import { type TQuizSubItem } from "../../types";
import { type TMatchingOption } from "../matching.types";
import { useExamEditorLock } from "./exam-editor-lock";
import { ExamMarkdownEditor } from "./exam-markdown-editor";
import { MatchingAnswerPicker } from "./matching-answer-picker";

export type TSectionEditorMatchingPairsProps = {
  subItems: TQuizSubItem[];
  options: TMatchingOption[];
  title?: string;
  editorMode?: "edit" | "preview";
  onSubItemChange: (index: number, patch: Partial<TQuizSubItem>) => void;
  onAddPair: () => void;
  onRemovePair: (index: number) => void;
};

const INLINE_CHEM = "inline text-sm [&>div]:inline [&>p]:m-0 [&>p]:inline";

export function SectionEditorMatchingPairs({
  subItems,
  options,
  title = "Cột 1 · Vế ghép",
  editorMode = "edit",
  onSubItemChange,
  onAddPair,
  onRemovePair,
}: TSectionEditorMatchingPairsProps) {
  const isEdit = editorMode === "edit";
  const { isStructureLocked } = useExamEditorLock();

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-foreground text-sm font-semibold">
          {title}
          <span className="text-muted-foreground ml-1.5 font-normal">({subItems.length})</span>
        </h3>

        {isEdit && !isStructureLocked ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onAddPair}
            className="text-primary hover:bg-primary/10 gap-1.5 text-sm font-semibold"
          >
            <Plus className="size-4" />
            Thêm vế ghép
          </Button>
        ) : null}
      </div>

      <div className="space-y-2.5">
        {subItems.map((subItem, sIdx) => {
          const matched = options.find((opt) => opt.letter === subItem.correctAnswer);

          return (
            <div
              key={subItem.id || sIdx}
              className="border-border/60 bg-card space-y-2.5 rounded-lg border p-3"
            >
              <div className="flex items-start gap-3">
                <span className="bg-primary/10 text-primary flex size-7 shrink-0 items-center justify-center rounded-md text-sm font-bold">
                  {sIdx + 1}
                </span>

                <div className="min-w-0 flex-1">
                  <ExamMarkdownEditor
                    value={subItem.content}
                    onChange={(val) => onSubItemChange(sIdx, { content: val })}
                    editorMode={editorMode}
                    placeholder={`Nội dung vế ghép ${sIdx + 1} (ví dụ: Dung dịch H2SO4 đặc)...`}
                    rows={1}
                    compact
                  />
                </div>

                {isEdit && !isStructureLocked && subItems.length > 1 ? (
                  <TooltipProvider delayDuration={200}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => onRemovePair(sIdx)}
                          className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive shrink-0"
                          aria-label="Xóa vế ghép này"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent side="top">Xóa vế ghép này</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                ) : null}
              </div>

              <div className="border-border/40 flex flex-wrap items-center gap-x-3 gap-y-2 border-t pt-2.5 pl-10">
                <span className="text-muted-foreground flex shrink-0 items-center gap-1.5 text-sm">
                  <ArrowRight className="size-4" />
                  Ghép với
                </span>

                {isEdit ? (
                  <MatchingAnswerPicker
                    options={options}
                    value={subItem.correctAnswer}
                    onChange={(letter) => onSubItemChange(sIdx, { correctAnswer: letter })}
                  />
                ) : (
                  <Badge
                    variant="outline"
                    className="border-success-500/30 bg-success-500/10 text-success-700 gap-1.5 px-2.5 py-1 text-sm font-semibold"
                  >
                    {matched ? (
                      <>
                        {matched.letter}
                        {matched.content.trim() ? (
                          <ChemRenderer content={matched.content} className={INLINE_CHEM} />
                        ) : null}
                      </>
                    ) : (
                      subItem.correctAnswer || "Chưa ghép"
                    )}
                  </Badge>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
