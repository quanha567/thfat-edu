"use client";

import { ChemRenderer, cleanMathBackslashes } from "@/components/chemistry/chem-renderer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Check, Pencil } from "lucide-react";
import {
  type ChangeEvent,
  type ClipboardEvent,
  type FocusEvent,
  useEffect,
  useRef,
  useState,
} from "react";

import { type TMathSnippet } from "../../constants/exam-editor.constants";
import { useExamImageUpload } from "../../hooks/use-exam-image-upload";
import { applySnippet } from "../../utils/apply-snippet";
import { ExamMarkdownInlinePreview } from "./exam-markdown-inline-preview";
import { ExamMarkdownSnippetBar } from "./exam-markdown-snippet-bar";

export type TExamMarkdownEditorProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  label?: string;
  error?: string;
  className?: string;
  editorMode?: "edit" | "preview";
  clickToEdit?: boolean;
  compact?: boolean;
};

export function ExamMarkdownEditor({
  value,
  onChange,
  placeholder = "Nhập nội dung...",
  rows = 3,
  label,
  error,
  className = "",
  editorMode = "edit",
  clickToEdit = true,
  compact = false,
}: TExamMarkdownEditorProps) {
  const [isEditing, setIsEditing] = useState(!value.trim());
  const [hasFocus, setHasFocus] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const valueRef = useRef(value);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const selectionRef = useRef<{ start: number; end: number } | null>(null);
  const isPickingImageRef = useRef(false);
  const { isUploading, uploadImage } = useExamImageUpload();

  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  useEffect(() => {
    const input = fileInputRef.current;

    if (!input) {
      return;
    }

    const handleCancel = () => {
      isPickingImageRef.current = false;
      selectionRef.current = null;
    };

    input.addEventListener("cancel", handleCancel);

    return () => input.removeEventListener("cancel", handleCancel);
  }, []);

  const handleInsertSnippet = (snippet: TMathSnippet) => {
    const textarea = textareaRef.current;
    const selection = {
      start: textarea?.selectionStart ?? value.length,
      end: textarea?.selectionEnd ?? value.length,
    };
    const result = applySnippet({ value, selection, snippet });

    onChange(result.value);

    requestAnimationFrame(() => {
      if (!textarea) return;
      textarea.focus();
      textarea.setSelectionRange(result.caret.start, result.caret.end);
    });
  };

  const handleUploadImage = async (file: File) => {
    const textarea = textareaRef.current;
    const length = valueRef.current.length;
    const selection = selectionRef.current ?? {
      start: textarea?.selectionStart ?? length,
      end: textarea?.selectionEnd ?? length,
    };

    selectionRef.current = null;

    const url = await uploadImage(file);

    if (!url) {
      return;
    }

    const current = valueRef.current;
    const snippet = `![ảnh minh họa](${url})`;
    const start = Math.min(selection.start, current.length);
    const end = Math.min(selection.end, current.length);

    onChange(current.slice(0, start) + snippet + current.slice(end));
  };

  const handleRequestImage = () => {
    const textarea = textareaRef.current;

    // Opening the native file dialog blurs the textarea; remember where to insert and keep the
    // editor open so the hidden file input stays mounted until a file is chosen.
    selectionRef.current = {
      start: textarea?.selectionStart ?? valueRef.current.length,
      end: textarea?.selectionEnd ?? valueRef.current.length,
    };
    isPickingImageRef.current = true;
    fileInputRef.current?.click();
  };

  const handleImageFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    e.target.value = "";
    isPickingImageRef.current = false;

    if (file) {
      void handleUploadImage(file);
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const imageFile = Array.from(e.clipboardData.files).find((file) =>
      file.type.startsWith("image/"),
    );

    if (!imageFile) {
      return;
    }

    e.preventDefault();
    void handleUploadImage(imageFile);
  };

  const handleStartEditing = () => {
    const cleaned = cleanMathBackslashes(value);
    if (cleaned !== value) {
      onChange(cleaned);
    }
    setIsEditing(true);
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  };

  const handleBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!containerRef.current?.contains(e.relatedTarget as Node | null)) {
      setHasFocus(false);
    }
    if (!clickToEdit || !value.trim() || isPickingImageRef.current || isUploading) return;
    if (!containerRef.current?.contains(e.relatedTarget as Node | null)) {
      const cleaned = cleanMathBackslashes(value);
      if (cleaned !== value) {
        onChange(cleaned);
      }
      setIsEditing(false);
    }
  };

  if (editorMode === "preview") {
    return (
      <div className={`space-y-1 ${className}`}>
        {label ? <span className="text-foreground/80 text-sm font-semibold">{label}</span> : null}
        <div className="text-foreground text-sm leading-relaxed">
          {value.trim() ? (
            <ChemRenderer content={value} />
          ) : (
            <p className="text-muted-foreground text-xs italic">
              {placeholder || "Chưa có nội dung..."}
            </p>
          )}
        </div>
      </div>
    );
  }

  if (compact) {
    if (clickToEdit && !isEditing && Boolean(value.trim())) {
      return (
        <button
          type="button"
          onClick={handleStartEditing}
          className={cn(
            "group/compact hover:bg-muted/40 flex min-h-10 w-full cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-left text-sm transition-colors",
            className,
          )}
          title="Nhấp để chỉnh sửa"
        >
          <div className="text-foreground leading-relaxed">
            <ChemRenderer content={value} />
          </div>
          <Pencil className="text-muted-foreground group-hover/compact:text-primary ml-2 size-4 shrink-0 opacity-0 transition-opacity group-hover/compact:opacity-100" />
        </button>
      );
    }

    return (
      <div
        ref={containerRef}
        onFocus={() => setHasFocus(true)}
        onBlur={handleBlur}
        className={cn("space-y-1.5", className)}
      >
        <div className="border-border/60 focus-within:border-primary/60 focus-within:ring-primary/20 bg-background overflow-hidden rounded-md border transition-colors focus-within:ring-2">
          {hasFocus ? (
            <ExamMarkdownSnippetBar onInsertSnippet={handleInsertSnippet} className="py-1.5" />
          ) : null}
          <Textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onPaste={handlePaste}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                const cleaned = cleanMathBackslashes(value);
                if (cleaned !== value) {
                  onChange(cleaned);
                }
                setIsEditing(false);
              }
            }}
            placeholder={placeholder}
            rows={1}
            className="placeholder:text-muted-foreground/60 field-sizing-content min-h-10 w-full resize-none rounded-none border-0 bg-transparent px-3 py-2 text-sm focus-visible:ring-0"
          />
        </div>
        <ExamMarkdownInlinePreview value={value} />
        {error ? <p className="text-destructive text-xs font-medium">{error}</p> : null}
      </div>
    );
  }

  const showRenderedView = clickToEdit && !isEditing && Boolean(value.trim());

  return (
    <div
      ref={containerRef}
      onBlur={handleBlur}
      className={cn(
        "group/editor rounded-lg border border-border/50 bg-muted/15 transition-all",
        isEditing
          ? "border-primary/60 bg-background shadow-xs ring-2 ring-primary/15"
          : "hover:border-primary/40 hover:bg-muted/25",
        className,
      )}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleImageFileChange}
      />

      {(label || showRenderedView) && (
        <div className="border-border/35 flex items-center justify-between border-b px-3 py-2">
          {label ? (
            <span className="text-foreground/80 text-sm font-semibold">{label}</span>
          ) : (
            <div />
          )}

          {showRenderedView ? (
            <button
              type="button"
              onClick={handleStartEditing}
              className="text-primary hover:text-primary/80 flex cursor-pointer items-center gap-1.5 text-xs font-semibold transition-colors"
            >
              <Pencil className="size-3.5" />
              <span>Sửa</span>
            </button>
          ) : null}
        </div>
      )}

      {showRenderedView ? (
        <button
          type="button"
          onClick={handleStartEditing}
          className="text-foreground w-full cursor-pointer p-3 text-left text-sm leading-relaxed"
          title="Nhấp để chỉnh sửa nội dung"
        >
          <ChemRenderer content={value} />
        </button>
      ) : (
        <div>
          <ExamMarkdownSnippetBar
            onInsertSnippet={handleInsertSnippet}
            onRequestImage={handleRequestImage}
            isUploadingImage={isUploading}
          />

          <Textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onPaste={handlePaste}
            placeholder={placeholder}
            rows={rows}
            className={`placeholder:text-muted-foreground/60 field-sizing-content min-h-20 resize-none border-0 bg-transparent px-3 py-2.5 text-sm focus-visible:ring-0 ${
              error ? "border-destructive focus-visible:ring-destructive" : ""
            }`}
          />

          <ExamMarkdownInlinePreview value={value} className="mx-3 mb-3" />

          {clickToEdit && value.trim() ? (
            <div className="border-border/30 bg-muted/15 flex items-center justify-end border-t px-2 py-1.5">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  const cleaned = cleanMathBackslashes(value);
                  if (cleaned !== value) {
                    onChange(cleaned);
                  }
                  setIsEditing(false);
                }}
                className="text-muted-foreground hover:text-foreground gap-1.5 text-xs font-semibold"
              >
                <Check className="text-success-600 size-4" />
                Xong
              </Button>
            </div>
          ) : null}
        </div>
      )}

      {error ? <p className="text-destructive p-2 text-xs font-medium">{error}</p> : null}
    </div>
  );
}
