// Phải đứng đầu: vá `fetch` trước khi OpenNext/Next khởi tạo (xem file này).
import "./install-backend-fetch";
import handler from "../.open-next/worker.js";
import { backendState, isApiRequest, type TBackendBinding } from "./backend-binding";

export type TFrontendEnv = {
  BE: TBackendBinding;
};

type TExecutionContext = {
  waitUntil: (promise: Promise<unknown>) => void;
  passThroughOnException: () => void;
};

/**
 * Entry của FE Worker. `/api/*` đi thẳng sang BE Worker qua service binding nên trình duyệt chỉ
 * thấy một origin (cookie `sameSite=lax` và CORS khớp chính xác vẫn dùng được, BE không cần
 * public). Mọi request khác do OpenNext xử lý như bình thường.
 */
export default {
  async fetch(request: Request, env: TFrontendEnv, ctx: TExecutionContext): Promise<Response> {
    backendState.binding = env.BE;

    if (isApiRequest(new URL(request.url))) {
      return env.BE.fetch(request);
    }

    return handler.fetch(request, env, ctx);
  },
};
