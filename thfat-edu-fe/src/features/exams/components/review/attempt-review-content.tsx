"use client";

import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { parseAsBoolean, useQueryState } from "nuqs";
import { useMemo } from "react";

import { type TAttemptReview } from "../../types";
import { buildReviewView, countMistakes, countStatuses } from "../../utils/attempt-review.utils";
import { AttemptReviewHeader } from "./attempt-review-header";
import { AttemptReviewNav } from "./attempt-review-nav";
import { AttemptReviewQuestion } from "./attempt-review-question";

export type TAttemptReviewContentProps = {
  review: TAttemptReview;
};

export function AttemptReviewContent({ review }: TAttemptReviewContentProps) {
  const [onlyMistakes, setOnlyMistakes] = useQueryState("sai", parseAsBoolean.withDefault(false));
  const mistakes = useMemo(() => countMistakes(review.sections), [review.sections]);
  const stats = useMemo(() => countStatuses(review.sections), [review.sections]);
  const views = useMemo(
    () => buildReviewView({ sections: review.sections, onlyMistakes }),
    [review.sections, onlyMistakes],
  );

  return (
    <div className="app-container space-y-6 pt-24 pb-12 md:pt-28">
      <AttemptReviewHeader review={review} stats={stats}>
        <div className="flex min-h-11 items-center gap-3">
          <Label htmlFor="only-mistakes" className="cursor-pointer text-sm font-medium">
            Chỉ hiện câu sai hoặc bỏ trống ({mistakes})
          </Label>
          <Switch
            id="only-mistakes"
            checked={onlyMistakes}
            onCheckedChange={(checked) => void setOnlyMistakes(checked || null)}
          />
        </div>
      </AttemptReviewHeader>

      {views.length === 0 ? (
        <p className="text-muted-foreground py-10 text-center text-sm">
          Không có câu sai hay bỏ trống. Làm tốt lắm!
        </p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
          <aside className="border-border bg-card rounded-xl border p-4 shadow-xs lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto">
            <AttemptReviewNav views={views} />
          </aside>

          <div className="space-y-8">
            {views.map(({ section, questions }) => (
              <section
                key={section.sectionId}
                aria-labelledby={`review-section-${section.sectionId}`}
                className="space-y-4"
              >
                <h2
                  id={`review-section-${section.sectionId}`}
                  className="text-h3 text-primary-900 border-primary-200 border-l-4 pl-3 font-bold"
                >
                  {section.title}
                </h2>
                {questions.map((item) => (
                  <AttemptReviewQuestion
                    key={item.question.questionId}
                    item={item}
                    sectionType={section.sectionType}
                  />
                ))}
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
