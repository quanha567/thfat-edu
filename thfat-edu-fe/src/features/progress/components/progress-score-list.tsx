import Link from "next/link";

import { PROGRESS_COPY } from "../constants/progress.constants";
import { type TProgressTrendItem } from "../types";
import { formatScore, formatSubmittedDate } from "../utils/progress.utils";

type TViewer = "owner" | "staff";

function ScoreRow({ item, viewer }: { item: TProgressTrendItem; viewer: TViewer }) {
  const reviewHref = `/exams/${item.quizId}/review/${item.attemptId}`;
  const isStaff = viewer === "staff";
  const ratio =
    item.score !== null && item.totalPoints > 0 ? Math.min(1, item.score / item.totalPoints) : 0;

  return (
    <li>
      <Link
        href={isStaff ? reviewHref : `/exams/${item.quizId}/result`}
        className="hover:bg-muted focus-visible:ring-ring -mx-2 flex min-h-11 flex-col justify-center gap-1.5 rounded-lg px-2 py-2 focus-visible:ring-2 focus-visible:outline-none"
      >
        <span className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
          <span className="text-foreground font-medium">
            <span className="text-muted-foreground mr-1.5 text-xs">{item.code}</span>
            {item.title}
          </span>
          <span className="text-muted-foreground text-xs">
            {formatSubmittedDate(item.submittedAt)}
          </span>
        </span>

        {item.score === null ? (
          <span className="text-muted-foreground text-xs">Đã làm · chưa công bố điểm</span>
        ) : (
          <span className="flex items-center gap-3">
            <span aria-hidden="true" className="bg-muted h-2 flex-1 overflow-hidden rounded-full">
              <span
                className="bg-primary block h-full rounded-full"
                style={{ width: `${ratio * 100}%` }}
              />
            </span>
            <span className="text-primary-700 text-sm font-bold tabular-nums">
              {formatScore(item.score)}/{formatScore(item.totalPoints)}
            </span>
          </span>
        )}
      </Link>

      {!isStaff && item.allowAnswerReview && (
        <Link
          href={reviewHref}
          className="text-primary-700 focus-visible:ring-ring -mx-2 inline-flex min-h-11 items-center px-2 text-xs font-semibold underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:outline-none"
        >
          Xem đáp án
        </Link>
      )}
    </li>
  );
}

type TProgressScoreListProps = { trend: TProgressTrendItem[]; viewer?: TViewer };

/**
 * Điểm từng đề gần nhất, đề mới nhất ở trên. Mỗi dòng dẫn tới bảng điểm của đề; nhân viên được dẫn
 * thẳng tới bài làm vì bảng điểm là của người đang đăng nhập.
 */
export function ProgressScoreList({ trend, viewer = "owner" }: TProgressScoreListProps) {
  const newestFirst = [...trend].reverse();
  const hasHiddenScore = trend.some((item) => !item.scoreVisible);

  return (
    <section
      aria-labelledby="progress-scores-title"
      className="border-border bg-card rounded-3xl border p-6 shadow-[var(--elevation-2)] sm:p-8"
    >
      <h2 id="progress-scores-title" className="text-h3 text-foreground font-bold">
        Điểm các đề gần nhất
      </h2>
      <p className="text-muted-foreground mt-1 mb-4 text-xs">
        {PROGRESS_COPY.trendLimitNote}
        {hasHiddenScore && ` ${PROGRESS_COPY.hiddenScoreNote}`}
      </p>
      <ul className="space-y-1">
        {newestFirst.map((item) => (
          <ScoreRow key={item.quizId} item={item} viewer={viewer} />
        ))}
      </ul>
    </section>
  );
}
