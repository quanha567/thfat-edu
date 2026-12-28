"use client";

import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { HolidayProvider } from "@/features/holiday/components/holiday-provider";
import { type TActiveHoliday } from "@/features/holiday/types/holiday.types";
import { installUnauthorizedRedirect } from "@/lib/auth-redirect";
import { queryKeys } from "@/lib/query-keys";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { useEffect, useState, type ReactNode } from "react";

export type TProvidersProps = {
  children: ReactNode;
  holiday: TActiveHoliday;
};

export function Providers({ children, holiday }: TProvidersProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  useEffect(
    () =>
      installUnauthorizedRedirect(() => {
        queryClient.setQueryData(queryKeys.auth.me(), null);
      }),
    [queryClient],
  );

  return (
    <QueryClientProvider client={queryClient}>
      <NuqsAdapter>
        <TooltipProvider>
          <HolidayProvider holiday={holiday}>{children}</HolidayProvider>
          <Toaster position="top-right" />
        </TooltipProvider>
      </NuqsAdapter>
    </QueryClientProvider>
  );
}
