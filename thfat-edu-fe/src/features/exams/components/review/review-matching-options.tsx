import { ChemRenderer } from "@/components/chemistry/chem-renderer";

import { type TAttemptReviewSubItem } from "../../types";
import { getMatchingOptions } from "../matching.types";

export type TReviewMatchingOptionsProps = {
  subItems: TAttemptReviewSubItem[];
};

/** Bảng các phương án dùng chung của câu ghép hợp, để đối chiếu với đáp án từng cặp. */
export function ReviewMatchingOptions({ subItems }: TReviewMatchingOptionsProps) {
  const options = getMatchingOptions(subItems).filter((option) => option.content !== "");

  if (options.length === 0) return null;

  return (
    <div className="border-border bg-muted/50 rounded-xl border p-3.5">
      <h4 className="text-foreground mb-2.5 text-xs font-bold">Các phương án ghép</h4>
      <ul className="grid gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <li
            key={option.letter}
            className="border-border bg-card flex items-start gap-2.5 rounded-lg border px-3 py-2 text-sm"
          >
            <span className="bg-primary-100 text-primary-800 flex size-6 shrink-0 items-center justify-center rounded-md text-xs font-bold">
              {option.letter}
            </span>
            <div className="min-w-0 flex-1">
              <ChemRenderer content={option.content} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
