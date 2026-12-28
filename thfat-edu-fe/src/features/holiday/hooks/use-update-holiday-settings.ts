import { getApiBaseUrl } from "@/lib/api";
import { extractApiErrorMessage } from "@/lib/api-error";
import { queryKeys } from "@/lib/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { revalidateHoliday } from "../actions/revalidate-holiday";
import { type THolidaySettings, type TUpdateHolidaySettingsInput } from "../types/holiday.types";

export function useUpdateHolidaySettings() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation<THolidaySettings, Error, TUpdateHolidaySettingsInput>({
    mutationFn: async (input) => {
      const res = await fetch(`${getApiBaseUrl()}/admin/settings/holiday`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(input),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(extractApiErrorMessage(errorData, "Không thể lưu lịch chủ đề."));
      }

      return res.json();
    },
    onSuccess: async (updated) => {
      queryClient.setQueryData(queryKeys.settings.holiday(), updated);
      await revalidateHoliday();
      router.refresh();
      toast.success("Đã lưu lịch chủ đề.");
    },
    onError: (error) => {
      toast.error(error.message || "Có lỗi xảy ra khi lưu lịch chủ đề.");
    },
  });
}
