import { Button } from "@/components/ui/button";
import Link from "next/link";

import { PROGRESS_COPY } from "../constants/progress.constants";

export function ProgressEmptyState() {
  return (
    <section className="border-border bg-card rounded-3xl border border-dashed p-6 text-center sm:p-8">
      <h2 className="text-h3 text-foreground font-bold">{PROGRESS_COPY.emptyTitle}</h2>
      <p className="text-muted-foreground mx-auto mt-2 max-w-md text-sm">
        {PROGRESS_COPY.emptyDescription}
      </p>
      <Button asChild className="mt-5 min-h-11">
        <Link href="/exams">{PROGRESS_COPY.emptyCta}</Link>
      </Button>
    </section>
  );
}
