"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { ChevronDown, ChevronUp, Loader2, Sparkles, Square, Wand2 } from "lucide-react";
import { useState } from "react";

import { useAiArticleAssistant } from "../hooks/use-ai-article-assistant";
import { toArticleMarkdown } from "../utils/to-article-markdown";

export type TAiArticleAssistantProps = {
  getCurrentContent?: () => string;
  currentContent?: string;
  onUpdateContent: (content: string) => void;
  onAutoFillMeta?: (title?: string, excerpt?: string) => void;
  onStreamingChange?: (isStreaming: boolean) => void;
};

export function AiArticleAssistant({
  getCurrentContent,
  currentContent,
  onUpdateContent,
  onAutoFillMeta,
  onStreamingChange,
}: TAiArticleAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [topic, setTopic] = useState("");
  const [refinedPrompt, setRefinedPrompt] = useState("");
  const [mode, setMode] = useState<"overwrite" | "append">("overwrite");

  const { isEnhancing, isStreaming, enhancePrompt, generateArticle, stopGenerating } =
    useAiArticleAssistant({
      onUpdateContent,
      onAutoFillMeta,
    });

  // Notify parent of streaming state changes if needed
  const handleStreamingChange = (streaming: boolean) => {
    onStreamingChange?.(streaming);
  };

  const handleEnhance = async () => {
    if (!topic.trim()) return;

    try {
      const result = await enhancePrompt(topic.trim());
      setRefinedPrompt(result);
    } catch {
      // Error handled in hook toast
    }
  };

  const handleStartGenerate = async () => {
    const promptToSend = refinedPrompt.trim() || topic.trim();
    if (!promptToSend) return;

    const editorContent = getCurrentContent ? getCurrentContent() : currentContent || "";
    // The AI streams Markdown, so what it is appended to must be Markdown too.
    const baseContent = toArticleMarkdown(editorContent);

    handleStreamingChange(true);
    await generateArticle(promptToSend, mode, baseContent);
    handleStreamingChange(false);
  };

  const handleStop = () => {
    stopGenerating();
    handleStreamingChange(false);
  };

  return (
    <Card className="border-primary/30 from-primary/5 via-background to-primary/5 bg-gradient-to-r shadow-xs">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="hover:bg-primary/5 flex w-full cursor-pointer items-center justify-between rounded-t-xl p-3.5 text-left transition-colors sm:px-4"
      >
        <div className="flex items-center gap-2.5">
          <div className="bg-primary/10 text-primary flex size-7 items-center justify-center rounded-lg">
            <Sparkles className="size-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-foreground text-sm font-semibold">Trợ lý viết bài AI</span>
              <Badge variant="secondary" className="text-xxs font-medium">
                NVIDIA Nemotron 3
              </Badge>
            </div>
            <p className="text-muted-foreground text-xs">
              Nhập ý tưởng để AI xây dựng dàn ý và soạn thảo nội dung trực tiếp vào bài viết
            </p>
          </div>
        </div>

        <span className="text-muted-foreground flex size-8 items-center justify-center">
          {isOpen ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
        </span>
      </button>

      {isOpen && (
        <CardContent className="border-border/60 space-y-4 border-t p-4 pt-3.5">
          {/* Step 1: Raw Idea Input */}
          <div className="space-y-1.5">
            <Label htmlFor="ai-topic" className="text-foreground text-xs font-semibold">
              Bước 1: Nhập chủ đề hoặc ý tưởng bài viết
            </Label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Textarea
                id="ai-topic"
                value={topic}
                disabled={isEnhancing || isStreaming}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Ví dụ: Phương pháp giải bài toán este đa chức có liên kết đôi, các lỗi học sinh hay mắc phải..."
                rows={2}
                className="resize-none text-xs leading-relaxed"
              />
              <Button
                type="button"
                onClick={handleEnhance}
                disabled={isEnhancing || isStreaming || !topic.trim()}
                className="h-auto shrink-0 gap-1.5 px-4 text-xs font-semibold"
              >
                {isEnhancing ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    <span>Đang phân tích...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="size-3.5" />
                    <span>Tối ưu dàn ý</span>
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Step 2: Refined Prompt & Generation */}
          {(refinedPrompt || isStreaming) && (
            <div className="border-border/80 bg-background/80 space-y-3 rounded-xl border p-3.5">
              <div className="flex items-center justify-between">
                <Label
                  htmlFor="ai-refined-prompt"
                  className="text-foreground text-xs font-semibold"
                >
                  Bước 2: Dàn ý và yêu cầu chi tiết (có thể chỉnh sửa trước khi tạo)
                </Label>
                <span className="text-muted-foreground text-xxs">
                  Chuẩn hóa cấu trúc sư phạm và công thức KaTeX
                </span>
              </div>

              <Textarea
                id="ai-refined-prompt"
                value={refinedPrompt}
                disabled={isStreaming}
                onChange={(e) => setRefinedPrompt(e.target.value)}
                rows={6}
                className="font-mono text-xs leading-relaxed"
              />

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <RadioGroup
                  value={mode}
                  onValueChange={(val) => setMode(val as "overwrite" | "append")}
                  disabled={isStreaming}
                  className="flex items-center gap-4"
                >
                  <div className="flex items-center space-x-1.5">
                    <RadioGroupItem value="overwrite" id="mode-overwrite" />
                    <Label htmlFor="mode-overwrite" className="cursor-pointer text-xs">
                      Ghi đè nội dung
                    </Label>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <RadioGroupItem value="append" id="mode-append" />
                    <Label htmlFor="mode-append" className="cursor-pointer text-xs">
                      Chèn tiếp vào cuối
                    </Label>
                  </div>
                </RadioGroup>

                <div className="flex items-center gap-2">
                  {isStreaming ? (
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={handleStop}
                      className="gap-1.5 text-xs font-semibold"
                    >
                      <Square className="size-3.5 fill-current" />
                      <span>Dừng tạo</span>
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleStartGenerate}
                      disabled={!refinedPrompt.trim() && !topic.trim()}
                      className="gap-1.5 text-xs font-semibold shadow-xs"
                    >
                      <Sparkles className="size-3.5" />
                      <span>Tạo nội dung bài viết</span>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}
