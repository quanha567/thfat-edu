"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { type Cell, flexRender, type Table } from "@tanstack/react-table";

import { DataTableEmptyState, type TDataTableEmptyStateProps } from "./data-table-empty";

export type TDataTableMobileListProps<TData> = TDataTableEmptyStateProps & {
  table: Table<TData>;
  isLoading: boolean;
};

const SKELETON_KEYS = ["list-1", "list-2", "list-3", "list-4"];

function renderCells<TData>(cells: Cell<TData, unknown>[]) {
  return cells.map((cell) => (
    <span key={cell.id} className="min-w-0">
      {flexRender(cell.column.columnDef.cell, cell.getContext())}
    </span>
  ));
}

export function DataTableMobileList<TData>({
  table,
  isLoading,
  ...emptyProps
}: TDataTableMobileListProps<TData>) {
  if (isLoading) {
    return (
      <ul className="divide-border/60 divide-y">
        {SKELETON_KEYS.map((key) => (
          <li key={key} className="space-y-2 px-4 py-3">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
          </li>
        ))}
      </ul>
    );
  }

  const rows = table.getRowModel().rows;

  if (rows.length === 0) return <DataTableEmptyState {...emptyProps} />;

  return (
    <ul className="divide-border/60 divide-y">
      {rows.map((row) => {
        const cells = row.getVisibleCells();
        const primary = cells.filter((c) => c.column.columnDef.meta?.mobile === "primary");
        const secondary = cells.filter((c) => c.column.columnDef.meta?.mobile === "secondary");
        const actions = cells.filter((c) => c.column.columnDef.meta?.mobile === "actions");

        return (
          <li key={row.id} className="flex items-start gap-3 px-4 py-3">
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-col gap-0.5">{renderCells(primary)}</div>
              {secondary.length > 0 && (
                <div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                  {renderCells(secondary)}
                </div>
              )}
            </div>
            {actions.length > 0 && <div className="shrink-0">{renderCells(actions)}</div>}
          </li>
        );
      })}
    </ul>
  );
}
