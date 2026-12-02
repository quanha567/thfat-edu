---
status: accepted
---

# Chuyển DB sang D1 và lưu hình trên R2

Chuyển dữ liệu từ Postgres (Neon qua Hyperdrive) sang **D1**, và ảnh người dùng tải lên từ ImageKit sang **R2** (phục vụ qua `cdn.thfat-edu.vn`), để gom toàn bộ hạ tầng về Cloudflare và bỏ hai nhà cung cấp ngoài. Quyết định này thay thế phần "D1 thay cho Postgres" bị loại trong ADR 0005, và phần "giữ ImageKit". Việc triển khai chia hai PR: R2 trước, D1 sau.

## Considered Options

- **Giữ Postgres + Hyperdrive:** không phải viết lại gì, giữ được transaction tương tác, `ilike`, `DISTINCT ON`. Bị loại vì mục tiêu gom hạ tầng và bỏ chi phí Neon.
- **PlanetScale Postgres qua Hyperdrive:** vẫn là một nhà cung cấp ngoài, không đạt mục tiêu gom hạ tầng.
- **R2 kèm Cloudflare Images/Transformations:** để sau. URL ảnh gốc giữ nguyên nên bật thêm sau này không phải đổi dữ liệu.

## Consequences

- **Phải viết lại schema Drizzle sang `sqlite-core`:** uuid thành `text`, enum thành `text` kèm `CHECK`, `timestamptz` thành `integer` (epoch ms), `jsonb` thành `text` (`mode: "json"`). 11 migration Postgres bị bỏ, thay bằng một baseline D1.
- **D1 không có transaction tương tác.** 5 chỗ đang dùng `transaction(async tx => …)` (classes, invite-codes, quizzes, users) phải viết lại thành `db.batch` hoặc câu lệnh nguyên tử, và uuid sinh ở ứng dụng trước khi ghi.
- **Không có `ilike`.** Tìm kiếm dùng `LIKE` (SQLite chỉ không phân biệt hoa thường với ASCII) kèm các biến thể chữ thường/Viết Hoa/CHỮ HOA của từ khóa (`containsAny` trong `src/db/like.ts`) để khớp chữ có dấu như Đ, Á. Không đạt thì mới cần cột chuẩn hóa bỏ dấu; không dùng FTS5 ở giai đoạn này.
- **`DISTINCT ON` ở bảng xếp hạng** viết lại bằng `row_number() over (partition by …)` trong CTE của query builder.
- **Giới hạn 100 tham số bind mỗi câu lệnh:** insert nhiều dòng chia lô bằng `chunkForD1` (`src/db/batch.ts`).
- **Giới hạn D1:** 10GB mỗi DB và ghi tập trung ở một region. Cần đo dung lượng DB hiện tại trước khi chép.
- **Dev và test:** trên Workers dùng binding D1. Ngoài Workers (Bun) **không dùng được remote bindings của wrangler** (`getPlatformProxy` báo lỗi dưới Bun, oven-sh/bun#39247). R2 đã xử lý bằng cách dev ghi qua CLI `wrangler r2 object put --remote`; D1 dùng hướng tương tự: ngoài Workers BE gọi D1 qua HTTP API (`src/db/remote-d1.ts`, cần `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, `D1_DATABASE_ID`). `bun test` dùng SQLite in-memory.
- **Chỉ có một D1, dev dùng thẳng production** (chưa có người dùng thật). Mọi script phá hủy (seed, reset, xóa) phải in tên D1 và dừng hỏi xác nhận. Chụp `wrangler d1 export` trước việc lớn; Time Travel (30 ngày) là lưới an toàn cuối. Khi có người dùng thật phải tách D1 dev.
- **Dữ liệu hiện có được giữ:** script chạy một lần chép Postgres sang D1 (bỏ `sessions` và `refresh_tokens`, đối chiếu số dòng). Script chuyển ảnh chạy trước trên Postgres để D1 nhận URL R2 ngay. Cả hai script đã bị xóa sau khi chuyển xong, và Neon cũng bị xóa (không giữ đường lui; D1 có Time Travel 30 ngày và `wrangler d1 export`).
- **R2:** một bucket công khai, key `avatars|articles|quizzes/<năm>/<tháng>/<uuid>.<đuôi>`, tên file là uuid do BE sinh. API upload trả `{ url, key }`, bỏ `fileId`. Giữ giới hạn jpg/png/webp, 5MB và kiểm tra magic bytes. Service import ảnh câu hỏi cũng chuyển sang R2.
- **CD:** áp migration bằng `wrangler d1 migrations apply` trước khi deploy Worker, bỏ `MIGRATION_DATABASE_URL`, Hyperdrive và `docker-compose.yml`.
