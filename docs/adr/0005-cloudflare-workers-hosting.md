---
status: accepted (phần D1 và ImageKit được ADR 0007 thay thế)
---

# Chạy trên Cloudflare Workers thay cho Vercel Services

Ứng dụng chuyển từ Vercel Services sang hai Cloudflare Worker (gói Workers Paid, $5/tháng): `thfat-edu-fe` (Next.js qua `@opennextjs/cloudflare`) và `thfat-edu-be` (Elysia với `CloudflareAdapter`). FE Worker nhận mọi request và chuyển `/api/*` sang BE qua service binding, nên trình duyệt vẫn chỉ thấy một origin như trước. Quyết định này thay thế các phần nói về Vercel trong ADR 0003 và ADR 0004; cách chạy và deploy xem `docs/DEPLOYMENT.md`.

## Considered Options

- **Giữ Vercel:** không cần sửa gì nhưng không đạt mục tiêu giảm chi phí và gom hạ tầng.
- **vinext thay cho OpenNext:** Cloudflare khuyến nghị, nhưng là bản cài đặt lại API của Next trên Vite, chưa xác minh được với Bun monorepo, `nuqs`, `@imagekit/next` và Windows. Chọn OpenNext vì chạy trên bản build Next thật. Có thể đánh giá lại vinext sau khi nó chín hơn (`npx vinext check` không sửa gì).
- **D1 thay cho Postgres:** phải đổi dialect Drizzle, viết lại schema và migration. Giữ Postgres hiện tại (Singapore) và nối qua Hyperdrive.
- **Tự làm auth thay cho Firebase Auth:** Cloudflare không có dịch vụ đăng nhập người dùng cuối. Giữ Firebase, BE verify token bằng `jose` và gọi REST Identity Toolkit cho các thao tác admin thay vì `firebase-admin`.

## Consequences

- **`cacheComponents` và PPR đã tắt.** OpenNext còn nhiều lỗi mở với chúng (revalidate, trang trống, crash chỉ ở production). Chỉ có hai chỗ dùng `"use cache"` và đã đổi sang `fetch` có `revalidate` và tag. Đừng bật lại khi chưa kiểm chứng trên Workers.
- **Import đề PDF đang tắt** trên Workers: `sharp` là native module, `pdfjs-dist` nặng CPU, và job chạy nền cần Durable Object hoặc Workflow. Route trả `503`, tab AI bị ẩn (`NEXT_PUBLIC_EXAM_IMPORT_ENABLED=false`), `sharp` và `pdfjs-dist` được thay bằng stub trong bản build Worker. Muốn bật lại phải thiết kế lại phần chạy nền.
- **Client Postgres tạo theo từng request** (Workers không dùng chung I/O giữa các request). `db` trong `src/db/index.ts` là proxy trỏ tới client của request hiện tại (qua `AsyncLocalStorage`), nên các service không phải đổi.
- **Workers không có `AsyncLocalStorage.enterWith()`.** Request id của logger (ADR 0004) nằm trong worker context ở chế độ Workers, còn ngoài Workers vẫn dùng `enterWith`.
- **`process.env.NODE_ENV` phải được ghim bằng `define` trong `wrangler.jsonc`.** Mặc định wrangler nhúng cứng `"development"` lúc build, làm rate limit, CORS localhost và ẩn chi tiết lỗi chạy sai chế độ.
- **Rate limit dùng Rate Limiting binding** (cửa sổ 10s hoặc 60s), nên bucket `register` đổi từ 5 lần/15 phút thành 3 lần/phút. Ngoài Workers vẫn đếm trong bộ nhớ.
- **BE không có URL public.** `FRONTEND_URL` của BE phải khớp chính xác URL FE vì CORS so khớp chính xác.
- **FE chỉ build được trên Linux** (OpenNext cần quyền tạo symlink). CI có job `cloudflare-build` để kiểm tra mỗi PR.
- FE phục vụ ở domain riêng `thfat-edu.vn` (`custom_domain` trong `wrangler.jsonc`); `workers.dev` và URL preview đã tắt để chỉ có một origin công khai. Đổi domain thì phải cập nhật `FRONTEND_URL`, `NEXT_PUBLIC_SITE_URL`, Firebase Authorized domains và hostname của Turnstile (xem `docs/DOMAIN.md`).
