"use client";

import { ChemRenderer } from "@/components/chemistry/chem-renderer";
import { Flag } from "lucide-react";

import { type TExamRoomSubItem } from "../types";

export type TTrueFalseTableProps = {
  subItems: TExamRoomSubItem[];
  answersMap: Record<string, { selectedAnswer: string | null; isFlagged: boolean }>;
  onAnswerChange: (subItemId: string, value: string) => void;
  onToggleFlag: (subItemId: string) => void;
};

export function TrueFalseTable({
  subItems,
  answersMap,
  onAnswerChange,
  onToggleFlag,
}: TTrueFalseTableProps) {
  return (
    <div className="border-border overflow-x-auto rounded-lg border">
      <table className="w-full text-left text-sm">
        <thead className="border-border bg-muted/50 text-muted-foreground border-b text-xs font-semibold">
          <tr>
            <th scope="col" className="w-10 px-3 py-2.5 text-center">
              Ý
            </th>
            <th scope="col" className="px-3 py-2.5">
              Nội dung phát biểu
            </th>
            <th scope="col" className="w-20 px-2 py-2.5 text-center">
              Đúng
            </th>
            <th scope="col" className="w-20 px-2 py-2.5 text-center">
              Sai
            </th>
            <th scope="col" className="w-10 px-2 py-2.5 text-center">
              <Flag className="text-muted-foreground mx-auto h-3.5 w-3.5" />
            </th>
          </tr>
        </thead>
        <tbody className="divide-border/60 bg-card divide-y">
          {subItems.map((si) => {
            const state = answersMap[si.id];
            const selectedAnswer = state?.selectedAnswer ?? "";
            const isFlagged = state?.isFlagged ?? false;

            return (
              <tr
                key={si.id}
                id={`subitem-${si.id}`}
                className="hover:bg-muted scroll-mt-24 transition-colors"
              >
                <td className="text-foreground px-3 py-3 text-center align-top text-xs font-bold">
                  {si.label}
                </td>
                <td className="text-foreground px-3 py-3 align-top text-sm leading-relaxed">
                  <ChemRenderer content={si.content} />
                </td>
                <td className="px-2 py-2.5 text-center align-middle">
                  <button
                    type="button"
                    onClick={() => onAnswerChange(si.id, "true")}
                    className={`w-full rounded-md px-2 py-1.5 text-xs font-bold transition-all ${
                      selectedAnswer === "true"
                        ? "bg-success-600 ring-success-600/30 text-white shadow-xs ring-2"
                        : "border-border bg-card text-muted-foreground hover:bg-muted border"
                    }`}
                  >
                    Đúng
                  </button>
                </td>
                <td className="px-2 py-2.5 text-center align-middle">
                  <button
                    type="button"
                    onClick={() => onAnswerChange(si.id, "false")}
                    className={`w-full rounded-md px-2 py-1.5 text-xs font-bold transition-all ${
                      selectedAnswer === "false"
                        ? "bg-error-600 ring-error-600/30 text-white shadow-xs ring-2"
                        : "border-border bg-card text-muted-foreground hover:bg-muted border"
                    }`}
                  >
                    Sai
                  </button>
                </td>
                <td className="px-2 py-2.5 text-center align-middle">
                  <button
                    type="button"
                    onClick={() => onToggleFlag(si.id)}
                    title={isFlagged ? "Bỏ đánh dấu" : "Đánh dấu ý này"}
                    className={`rounded-md p-1.5 transition-colors ${
                      isFlagged
                        ? "bg-warning-100 text-warning-700 hover:bg-warning-200 "
                        : "text-muted-foreground/50 hover:bg-muted hover:text-muted-foreground"
                    }`}
                  >
                    <Flag
                      className={`h-4 w-4 ${isFlagged ? "text-warning-500 fill-current" : ""}`}
                    />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
