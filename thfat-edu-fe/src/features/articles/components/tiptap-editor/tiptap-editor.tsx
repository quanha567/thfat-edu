"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import { useEffect } from "react";

import { toEditorHtml } from "../../utils/to-editor-html";
import { TIPTAP_EXTENSIONS } from "./tiptap-extensions";
import { TiptapToolbar } from "./tiptap-toolbar";

export type TTiptapEditorProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  editable?: boolean;
  /** Whether the toolbar offers inline image uploads. */
  canUploadImages?: boolean;
};

export function TiptapEditor({
  value,
  onChange,
  className = "",
  editable = true,
  canUploadImages,
}: TTiptapEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,
    editable,
    extensions: TIPTAP_EXTENSIONS,
    content: toEditorHtml(value),
    editorProps: {
      attributes: {
        class:
          "prose prose-sm sm:prose-base max-w-none min-h-[360px] p-4 sm:p-6 focus:outline-none focus-visible:outline-none",
      },
    },
    onUpdate: ({ editor: activeEditor }) => {
      onChange(activeEditor.getHTML());
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(toEditorHtml(value), { emitUpdate: false });
    }
  }, [value, editor]);

  return (
    <div
      className={`border-border/80 bg-card focus-within:ring-primary-500/20 focus-within:border-primary-500 flex flex-col overflow-hidden rounded-xl border shadow-2xs transition-all focus-within:ring-2 ${className}`}
    >
      {editable && <TiptapToolbar editor={editor} canUploadImages={canUploadImages} />}
      <div className="flex-1 overflow-y-auto">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
