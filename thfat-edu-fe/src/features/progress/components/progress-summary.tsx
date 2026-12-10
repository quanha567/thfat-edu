type TProgressSummaryProps = { examCount: number; activeDays: number };

function StatTile({ label, value }: { label: string; value: number }) {
  return (
    <div className="border-border bg-card rounded-2xl border p-4 shadow-[var(--elevation-1)] sm:p-5">
      <dt className="text-muted-foreground text-sm">{label}</dt>
      <dd className="text-h2 text-primary-800 mt-1 font-bold">{value}</dd>
    </div>
  );
}

/** Hai số tóm tắt: số đề đã làm (đếm đề, không đếm lượt) và số ngày có luyện trong 26 tuần. */
export function ProgressSummary({ examCount, activeDays }: TProgressSummaryProps) {
  return (
    <dl className="grid grid-cols-2 gap-3 sm:gap-4">
      <StatTile label="Đề đã làm" value={examCount} />
      <StatTile label="Ngày có luyện (26 tuần)" value={activeDays} />
    </dl>
  );
}
