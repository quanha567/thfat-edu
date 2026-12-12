import { getApiBaseUrl } from "@/lib/api";
import { extractApiErrorMessage } from "@/lib/api-error";

type TFetchStudentsOptions = {
  path: string;
  errorMessage: string;
};

export async function fetchStudents<TResponse>({
  path,
  errorMessage,
}: TFetchStudentsOptions): Promise<TResponse> {
  const baseUrl = getApiBaseUrl();
  const cleanBase = baseUrl.endsWith("/api") ? baseUrl : `${baseUrl}/api`;
  const res = await fetch(`${cleanBase}/students${path}`, { credentials: "include" });

  if (!res.ok) {
    const errorData = await res.json().catch(() => null);

    throw new Error(extractApiErrorMessage(errorData, errorMessage));
  }

  return res.json();
}
