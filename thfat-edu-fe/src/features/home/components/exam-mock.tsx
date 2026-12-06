import { EXAM_PREVIEW_DATA, type TPaletteState } from "@/features/home/constants/home-preview.data";
import { ArrowLeft, Clock, Flag, Send } from "lucide-react";

const { mock } = EXAM_PREVIEW_DATA;
const ANSWERED_COUNT = mock.palette.filter((cell) => cell.state === "done").length;

/** Màu từng ô trong bảng câu hỏi, lấy đúng từ `ExamQuestionPalette` của phòng thi thật. */
const CELL_CLASS: Record<TPaletteState, string> = {
  done: "bg-primary-700 text-white",
  active: "border-2 border-primary-600 bg-primary-50/50 text-primary-700 font-extrabold",
  todo: "border border-border bg-card text-foreground",
};

function MockHeader() {
  return (
    <div className="border-border bg-card flex items-center justify-between gap-3 border-b px-4 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="border-border inline-flex size-8 shrink-0 items-center justify-center rounded-md border">
          <ArrowLeft className="size-4" />
        </span>
        <p className="text-foreground truncate text-sm font-bold">{mock.examTitle}</p>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <span className="bg-muted text-foreground inline-flex items-center gap-2 rounded-lg px-3 py-1.5 font-mono text-sm font-bold tracking-wider">
          <Clock className="text-muted-foreground size-4" />
          {mock.time}
        </span>
        <span className="bg-primary-700 inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-semibold text-white">
          <Send className="size-4" />
          <span className="hidden sm:inline">Nộp bài</span>
        </span>
      </div>
    </div>
  );
}

function MockQuestion() {
  return (
    <div className="space-y-4">
      <p className="text-foreground text-sm leading-relaxed font-medium">
        <span className="font-bold">Câu 1. </span>
        Cho phương trình phản ứng: 2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O. Tổng hệ số cân
        bằng của phương trình là:
      </p>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {mock.options.map((option) => (
          <span
            key={option.id}
            className={`flex items-center gap-3 rounded-xl border p-3.5 text-sm ${
              option.selected
                ? "border-primary-600 bg-primary-50/80 text-primary-950 ring-primary-600/30 font-semibold ring-2"
                : "border-border bg-card text-foreground"
            }`}
          >
            <span
              className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                option.selected ? "bg-primary-700 text-white" : "border-border bg-muted border"
              }`}
            >
              {option.id}
            </span>
            {option.text}
          </span>
        ))}
      </div>
    </div>
  );
}

function MockPalette() {
  return (
    <div className="border-border bg-card flex flex-col gap-3 rounded-xl border p-4">
      <div className="border-border/60 flex items-center justify-between border-b pb-3">
        <p className="text-foreground text-sm font-bold">Bảng câu hỏi</p>
        <span className="text-muted-foreground text-xs font-medium">
          {ANSWERED_COUNT} / {mock.palette.length} câu
        </span>
      </div>

      <div className="text-muted-foreground grid grid-cols-2 gap-2 text-xs">
        <span className="flex items-center gap-1.5">
          <span className="bg-primary-700 size-3 rounded-xs" />
          Đã làm
        </span>
        <span className="flex items-center gap-1.5">
          <span className="border-border bg-card size-3 rounded-xs border" />
          Chưa làm
        </span>
        <span className="col-span-2 flex items-center gap-1.5">
          <span className="bg-warning-500 flex size-3 items-center justify-center rounded-xs text-white">
            <Flag className="size-2 fill-current" />
          </span>
          Đánh dấu xem lại
        </span>
      </div>

      <p className="text-muted-foreground truncate text-xs font-semibold">{mock.sectionTitle}</p>
      <div className="grid grid-cols-5 gap-1.5">
        {mock.palette.map((cell, index) => (
          <span
            // eslint-disable-next-line react/no-array-index-key -- danh sách tĩnh, không đổi thứ tự
            key={index}
            className={`relative flex h-9 items-center justify-center rounded-md text-xs font-bold ${CELL_CLASS[cell.state]}`}
          >
            {index + 1}
            {cell.isFlagged && (
              <span className="bg-warning-500 absolute -top-1 -right-1 flex size-3.5 items-center justify-center rounded-full text-white">
                <Flag className="size-2 fill-current" />
              </span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Khung mô phỏng phòng thi, bám bố cục và màu của phòng thi thật. Chỉ để xem, không thao tác được. */
export function ExamMock() {
  return (
    <div
      aria-hidden="true"
      className="border-border bg-background overflow-hidden rounded-3xl border shadow-[var(--elevation-3)]"
    >
      <MockHeader />

      <div className="bg-muted/40 grid grid-cols-1 gap-4 p-4 sm:grid-cols-[1fr_13rem] sm:p-5">
        <div className="border-border bg-card rounded-xl border p-4 shadow-xs sm:p-5">
          <MockQuestion />
        </div>
        <MockPalette />
      </div>
    </div>
  );
}
