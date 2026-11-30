import { backendState, createBackendAwareFetch } from "./backend-binding";

// Module chỉ có tác dụng phụ: phải được import TRƯỚC `.open-next/worker.js` để Next vá `fetch` chồng
// lên bản này (giữ nguyên cache và tag của Next) thay vì bản gốc.
globalThis.fetch = createBackendAwareFetch({
  originalFetch: globalThis.fetch.bind(globalThis),
  getBackend: () => backendState.binding,
});
