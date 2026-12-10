import { getApiBaseUrl } from "@/lib/api";
import { extractApiErrorMessage } from "@/lib/api-error";

export function getClassesApiUrl(path = ""): string {
  const baseUrl = getApiBaseUrl();
  const cleanBase = baseUrl.endsWith("/api") ? baseUrl : `${baseUrl}/api`;

  return `${cleanBase}/classes${path}`;
}

export type TClassesRequestOptions = {
  path?: string;
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  fallbackMessage: string;
};

/** Gọi API lớp học; lỗi trả về `Error` mang thông báo tiếng Việt từ server. */
export async function requestClasses<TResponse>({
  path = "",
  method = "GET",
  body,
  fallbackMessage,
}: TClassesRequestOptions): Promise<TResponse> {
  const res = await fetch(getClassesApiUrl(path), {
    method,
    credentials: "include",
    ...(body === undefined
      ? {}
      : {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => null);

    throw new Error(extractApiErrorMessage(errorData, fallbackMessage));
  }

  return res.json();
}
