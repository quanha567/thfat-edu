"use client";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { type Nullable, type OnChange } from "@thfat-edu/shared";

import { type TLeaderboardQuiz } from "../types/leaderboard.types";

export type TLeaderboardQuizSelectProps = {
  quizzes: TLeaderboardQuiz[];
  value: Nullable<TLeaderboardQuiz>;
  onChange: OnChange<TLeaderboardQuiz>;
  disabled?: boolean;
};

function getQuizLabel(quiz: TLeaderboardQuiz): string {
  return `${quiz.title} (${quiz.code})`;
}

export function LeaderboardQuizSelect({
  quizzes,
  value,
  onChange,
  disabled,
}: TLeaderboardQuizSelectProps) {
  return (
    <Combobox
      items={quizzes}
      value={value}
      itemToStringLabel={getQuizLabel}
      isItemEqualToValue={(item, selected) => item.id === selected.id}
      onValueChange={(next) => {
        if (next) onChange(next);
      }}
      disabled={disabled}
    >
      <ComboboxInput
        placeholder="Chọn hoặc tìm đề thi..."
        aria-label="Chọn đề thi"
        className="text-foreground w-full bg-white sm:w-80"
      />
      <ComboboxContent>
        <ComboboxEmpty>Không tìm thấy đề phù hợp.</ComboboxEmpty>
        <ComboboxList>
          {(quiz: TLeaderboardQuiz) => (
            <ComboboxItem key={quiz.id} value={quiz}>
              <span className="flex min-w-0 flex-col">
                <span className="truncate font-medium">{quiz.title}</span>
                <span className="text-muted-foreground text-xs">
                  {quiz.code} · {quiz.participantCount} thí sinh
                </span>
              </span>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
