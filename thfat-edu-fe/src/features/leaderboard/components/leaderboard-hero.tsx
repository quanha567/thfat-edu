import { type WithChildren } from "@thfat-edu/shared";

/** Tiêu đề trang; `children` là ô chọn đề đặt bên phải. */
export function LeaderboardHero({ children }: WithChildren) {
  return (
    <div className="flex flex-col gap-6 text-white sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-0.5">
        <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
          Bảng{" "}
          <span data-holiday-text="accent" className="text-cyan-300">
            Vinh Danh
          </span>
        </h1>
        <p
          data-holiday-text="body"
          className="text-primary-100/80 max-w-xl text-xs font-normal sm:text-sm"
        >
          Những thí sinh xuất sắc nhất của từng đề thi thử V-SAT môn Hóa học.
        </p>
      </div>

      <div className="w-full sm:w-auto">{children}</div>
    </div>
  );
}
