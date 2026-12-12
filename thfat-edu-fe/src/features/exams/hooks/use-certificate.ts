import { getApiBaseUrl } from "@/lib/api";
import { extractApiErrorMessage } from "@/lib/api-error";
import { queryKeys } from "@/lib/query-keys";
import { useQuery } from "@tanstack/react-query";

export type TCertificate = {
  certCode: string;
  quizId: string;
  quizTitle: string;
  studentName: string;
  score: string;
  totalPoints: string;
  submittedAt: string;
};

export function useCertificate(attemptId: string) {
  return useQuery<TCertificate>({
    queryKey: queryKeys.studentExams.certificate(attemptId),
    queryFn: async () => {
      const res = await fetch(`${getApiBaseUrl()}/certificates/${encodeURIComponent(attemptId)}`);

      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(extractApiErrorMessage(errorData, "Không thể xác thực phiếu điểm."));
      }

      return res.json();
    },
    retry: false,
  });
}
