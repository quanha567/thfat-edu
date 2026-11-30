/**
 * Thay thế `sharp` và `pdfjs-dist` trong bản build Cloudflare Workers (xem `alias` trong
 * wrangler.jsonc). Import đề PDF đang tắt trên Workers, nên các module này không bao giờ được gọi;
 * stub chỉ để bundler không kéo native module và pdf.js (vài MB) vào Worker.
 */
function disabled(): never {
  throw new Error("PDF import is not available on Cloudflare Workers.");
}

export const OPS = {};
export const WorkerMessageHandler = {};
export const getDocument = disabled;

export default disabled;
