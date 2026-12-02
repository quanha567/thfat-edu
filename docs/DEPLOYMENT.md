# Hướng dẫn Thiết lập & Triển khai Cloudflare Workers (Deployment Guide)

Tài liệu này hướng dẫn thiết lập và triển khai **`thfat-edu`** lên **Cloudflare Workers (gói Workers Paid, $5/tháng)** thông qua **GitHub Actions**.

> **Sắp thay đổi:** DB sẽ chuyển từ Postgres/Hyperdrive sang D1 và ảnh từ ImageKit sang R2 (xem `docs/adr/0007-d1-and-r2-replace-postgres-and-imagekit.md`). Các mục về Hyperdrive, ImageKit, migration và chạy local bên dưới sẽ được cập nhật trong từng PR triển khai; đến lúc đó, tài liệu này vẫn mô tả trạng thái hiện tại.

---

## 1. Kiến trúc tổng quan

Hai Worker, một origin duy nhất:

| Worker         | Thư mục        | Công nghệ                     | Truy cập                                  |
| :------------- | :------------- | :---------------------------- | :---------------------------------------- |
| `thfat`        | `thfat-edu-fe` | Next.js 16 + OpenNext adapter | Public (`thfat-edu.vn`)                   |
| `thfat-edu-be` | `thfat-edu-be` | Elysia (`CloudflareAdapter`)  | **Không public**, chỉ qua service binding |

- **FE Worker nhận mọi request.** `/api/*` được chuyển sang BE qua service binding `BE` (xem `thfat-edu-fe/cloudflare/worker.ts`), nên trình duyệt chỉ thấy một origin: cookie `sameSite=lax` và CORS khớp chính xác vẫn dùng được.
- **Gọi BE phía server (SSR)** dùng host giả `http://backend.internal` (biến `BACKEND_URL`), cũng đi qua service binding.
- **Database**: Postgres hiện tại (Singapore), nối qua **Hyperdrive** (`env.HYPERDRIVE`). Mỗi request tạo một client `postgres-js` riêng (`max: 5`).
- **Cache của FE**: R2 (incremental cache) + D1 (tag cache cho `updateTag`/`revalidateTag`).
- **Rate limit**: Rate Limiting binding (`RL_LOGIN`, `RL_REGISTER`, `RL_EXPENSIVE`, `RL_WRITE`, `RL_READ`).
- **Ảnh tải lên**: R2 bucket `thfat-edu-media` (binding `MEDIA`), phục vụ công khai qua `https://cdn.thfat-edu.vn`.
- **Giữ nguyên**: Firebase Auth (BE verify token bằng `jose`), NVIDIA NIM.

### Giới hạn đã biết

- **Import đề từ PDF đang tắt** trên Workers (`sharp`/`pdfjs-dist` không chạy được): nút bị ẩn ở FE (`NEXT_PUBLIC_EXAM_IMPORT_ENABLED=false`) và các route `/quizzes/import/*` trả `503`.
- **Rate limit `register`** là 3 lần/phút (binding chỉ hỗ trợ cửa sổ 10s hoặc 60s), trước đây 5 lần/15 phút.
- **`cacheComponents`/PPR đã tắt** vì OpenNext chưa ổn định với chúng.
- **Build FE chỉ chạy trên Linux** (CI). Trên Windows, OpenNext lỗi do không có quyền tạo symlink; dev hằng ngày vẫn dùng `bun run dev:fe` và `bun run dev:be`.

---

## 2. Bước 1: Tạo tài nguyên Cloudflare (làm một lần)

Cần cài `wrangler` và đăng nhập (`bunx wrangler login`) trên máy Linux/WSL hoặc dùng Dashboard.

1. **Account**: tạo tài khoản Cloudflare và nâng cấp lên **Workers Paid** (Dashboard $\rightarrow$ Workers & Pages $\rightarrow$ Plans).
2. **Hyperdrive** (trỏ vào Postgres Singapore hiện tại):

   ```bash
   bunx wrangler hyperdrive create thfat-edu-db --connection-string="postgres://USER:PASSWORD@HOST:5432/DBNAME"
   ```

   Ghi lại `id` được in ra.

3. **R2 bucket**:

   ```bash
   bunx wrangler r2 bucket create thfat-edu-next-cache
   ```

   **R2 bucket cho ảnh tải lên** (ADR 0007, làm **trước khi deploy BE**):

   ```bash
   bunx wrangler r2 bucket create thfat-edu-media
   ```

   Rồi vào Dashboard $\rightarrow$ R2 $\rightarrow$ `thfat-edu-media` $\rightarrow$ Settings $\rightarrow$ **Custom Domains** $\rightarrow$ thêm `cdn.thfat-edu.vn` (domain phải nằm trong cùng Cloudflare account). Không bật `r2.dev`. Binding `MEDIA` đã khai báo trong `thfat-edu-be/wrangler.jsonc` với `remote: true`, nên `bun run dev:be` cũng ghi vào bucket này.

4. **D1 database** (tag cache; bảng `revalidations` do `opennextjs-cloudflare deploy` tự tạo):

   ```bash
   bunx wrangler d1 create thfat-edu-next-tags
   ```

   Ghi lại `database_id`.

5. **API token** cho GitHub Actions: Dashboard $\rightarrow$ My Profile $\rightarrow$ API Tokens $\rightarrow$ Create Token $\rightarrow$ template **Edit Cloudflare Workers**, rồi thêm quyền **D1: Edit**, **Workers R2 Storage: Edit** và **Hyperdrive: Edit** trên đúng account. Ghi lại **Account ID** (Dashboard $\rightarrow$ Workers & Pages $\rightarrow$ cột phải).

---

## 3. Bước 2: Điền cấu hình trong repo

**`thfat-edu-be/wrangler.jsonc`** — thay các giá trị `REPLACE_ME`:

| Khoá                       | Giá trị                                                      |
| :------------------------- | :----------------------------------------------------------- |
| `hyperdrive[0].id`         | ID Hyperdrive ở bước 1                                       |
| `vars.FRONTEND_URL`        | `https://thfat-edu.vn` (domain của FE, xem `docs/DOMAIN.md`) |
| `vars.FIREBASE_PROJECT_ID` | Project ID Firebase                                          |
| `vars.MEDIA_PUBLIC_URL`    | `https://cdn.thfat-edu.vn` (custom domain của bucket R2)     |

**`thfat-edu-fe/wrangler.jsonc`** — thay `d1_databases[0].database_id` bằng ID D1 ở bước 1 (và tên bucket R2 nếu bạn đặt khác).

---

## 4. Bước 3: Secrets và biến cho GitHub Actions

GitHub Repo $\rightarrow$ **Settings** $\rightarrow$ **Secrets and variables** $\rightarrow$ **Actions**.

**Secrets**:

| Tên                     | Mô tả          |
| :---------------------- | :------------- |
| `CLOUDFLARE_API_TOKEN`  | Token ở bước 1 |
| `CLOUDFLARE_ACCOUNT_ID` | Account ID     |

**Variables** (giá trị công khai, được nhúng vào bundle FE lúc build):

`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`, `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`.

> Không đặt `NEXT_PUBLIC_API_URL`: trình duyệt gọi `/api` cùng origin.

---

## 5. Bước 4: Deploy lần đầu và đặt secrets cho Worker

Secrets của Worker (không nằm trong repo) đặt bằng `wrangler secret put` **trong thư mục `thfat-edu-be`**:

```bash
cd thfat-edu-be
bunx wrangler deploy                      # tạo Worker lần đầu
bunx wrangler secret put JWT_SECRET
bunx wrangler secret put FIREBASE_CLIENT_EMAIL
bunx wrangler secret put FIREBASE_PRIVATE_KEY
bunx wrangler secret put NVIDIA_API_KEY
bunx wrangler secret put ADMIN_EMAIL
```

FE không build được trên Windows nên lần deploy đầu của FE do CD làm: khi PR được merge vào `main` và CI xanh, CD tự deploy BE rồi FE (BE luôn lên trước). Nút **Run workflow** thủ công chỉ xuất hiện sau khi `cd.yml` đã nằm trên `main`. Vì vậy hãy hoàn tất bước 2 đến 3 và đặt secrets ở trên **trước khi merge**.

**URL FE** là `https://thfat-edu.vn` (Worker FE tên `thfat`; URL `workers.dev` đã tắt, xem `docs/DOMAIN.md`). Hãy làm **trước khi merge**:

1. Đặt `FRONTEND_URL` trong `thfat-edu-be/wrangler.jsonc` đúng bằng URL này (khớp chính xác, không dấu `/` cuối) và `NEXT_PUBLIC_SITE_URL` (GitHub variable) bằng cùng giá trị. Nếu `FRONTEND_URL` sai, ứng dụng vẫn chạy vì trình duyệt gọi `/api` cùng origin, nhưng mọi request cross-origin vào BE sẽ bị CORS chặn.
2. Thêm domain FE vào **Firebase Console $\rightarrow$ Authentication $\rightarrow$ Settings $\rightarrow$ Authorized domains**, nếu không đăng nhập sẽ bị chặn.

---

## 6. Database migrations

Hyperdrive không dùng để chạy `drizzle-kit`. Chạy migration từ máy bạn, trỏ thẳng vào Postgres:

```bash
cd thfat-edu-be
DATABASE_URL="postgres://..." bun run db:migrate
```

---

## 7. Kiểm tra sau khi deploy

Trên URL thật:

- [ ] Đăng nhập Firebase thành công và có cookie `session_token`.
- [ ] Làm một bài thi, nộp bài và xem kết quả.
- [ ] Tạo bài viết bằng AI (SSE chạy đủ, không bị cắt).
- [ ] Rate limit hoạt động: gọi sai `/api/auth/login` liên tục sẽ nhận `429`.
- [ ] Rate limit tính theo **IP thật của từng người dùng** (BE đọc `cf-connecting-ip`). Nếu mọi người bị tính chung một IP thì cần sửa cách lấy IP.
- [ ] Lưu thông tin site ở trang admin và footer cập nhật (kiểm tra `updateTag`).

---

## 8. Chạy local

Không đổi: `bun run db:up` (Postgres), `bun run dev:be` (`:3001`) và `bun run dev:fe` (`:3000`) ở thư mục gốc. Muốn chạy thử Worker thật, dùng Linux/WSL: `bun run cf:dev` trong `thfat-edu-be` và `bun run cf:preview` trong `thfat-edu-fe`.

---

## 9. Cắt chuyển production và gỡ Vercel

Chưa có user thật nên cắt chuyển một lần, không chạy song song. Thứ tự:

1. **Hoàn tất mục 2 đến 5** (tài nguyên Cloudflare, `wrangler.jsonc`, secrets, deploy lần đầu).
2. **Kiểm tra theo mục 7** trên `https://thfat-edu.vn`. Chưa gỡ gì của Vercel trước khi checklist đạt hết.
3. **Merge PR gỡ Vercel** (xoá `vercel.json`, các nhánh code `VERCEL`). Từ lúc này `main` chỉ deploy lên Cloudflare.
4. **Dọn phía Vercel và GitHub** (làm tay, sau khi ổn định 1 đến 2 tuần):
   - Xoá các secret `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` trong GitHub.
   - Xoá project trên Vercel Dashboard.

### Quay lại Vercel nếu có sự cố

Bản Vercel hiện tại vẫn chạy nguyên trạng cho đến khi bạn xoá project, và dùng **cùng một database**, nên có thể dùng lại URL `*.vercel.app` cũ ngay lập tức (cookie tách theo origin nên người dùng chỉ cần đăng nhập lại). Vì vậy **đừng xoá project Vercel trước khi hết thời gian theo dõi**. Nếu cần deploy lại Vercel từ code cũ thì checkout commit trước PR gỡ Vercel, vì `vercel.json` và workflow Vercel đã bị xoá khỏi `main`.

### Việc còn lại sau khi chuyển

- Đặt `NEXT_PUBLIC_SITE_URL` (GitHub variable) đúng bằng URL FE mới. Giá trị mặc định trong `thfat-edu-fe/src/config/site.config.ts` là `https://thfat-edu.vn`, và CD báo lỗi nếu thiếu biến này.
- Khi mua domain riêng: gắn custom domain cho FE Worker, rồi cập nhật `FRONTEND_URL` (BE), `NEXT_PUBLIC_SITE_URL` và Firebase Authorized domains.

---

## 10. Vận hành sau deploy

### Migration tự động (tuỳ chọn)

CD có bước **Apply database migrations**, chỉ chạy khi có file mới trong `thfat-edu-be/src/db/migrations/` **và** đã đặt GitHub secret `MIGRATION_DATABASE_URL`. Dùng connection string **trực tiếp** của Postgres (không qua Hyperdrive, không dùng endpoint pooler). Nếu chưa đặt secret, CD chỉ cảnh báo và bạn chạy `bun run db:migrate` tay như mục 6.

Migration chạy **trước** khi deploy code mới, nên phải tương thích ngược với code đang chạy: thêm cột hoặc bảng trước, chỉ xoá hoặc đổi tên ở một lần deploy sau khi code không còn dùng.

### Smoke test và rollback

Sau mỗi lần deploy, CD gọi `$NEXT_PUBLIC_SITE_URL/api/health` (phải trả `"status":"ok"` và `"environment":"production"`) và trang chủ, thử lại tối đa 6 lần. Nếu đỏ, rollback từng Worker về phiên bản trước (chạy trong thư mục tương ứng, cần đăng nhập `wrangler`):

```bash
cd thfat-edu-fe && bunx wrangler rollback --name thfat
cd thfat-edu-be && bunx wrangler rollback --name thfat-edu-be
```

`wrangler rollback` chỉ đổi mã và biến của Worker; nó không hoàn tác migration DB và không đổi secrets.

### Giám sát

- Logs: Dashboard, Worker, Observability (đã bật). BE ghi log JSON qua `pino`.
- Hyperdrive giới hạn tối đa 60 kết nối tới Postgres (`origin_connection_limit`); theo dõi giới hạn kết nối của gói Neon đang dùng.
- Đặt thông báo chi phí trong Cloudflare Dashboard (Billing, Notifications).
- Dependabot (`.github/dependabot.yml`) mở PR cập nhật dependency mỗi tuần.
