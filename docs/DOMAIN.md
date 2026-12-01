# Domain `thfat-edu.vn`

FE Worker `thfat` được gắn domain `thfat-edu.vn` (khai báo trong `thfat-edu-fe/wrangler.jsonc`, mục `routes` với `custom_domain: true`). Cloudflare tự tạo bản ghi DNS (loại Worker, proxied) và chứng chỉ SSL. BE không có domain riêng: trình duyệt gọi `/api` cùng origin, FE chuyển sang BE qua service binding.

## Cấu hình phải khớp với domain

| Nơi                                                                | Giá trị                |
| :----------------------------------------------------------------- | :--------------------- |
| `thfat-edu-be/wrangler.jsonc`, `vars.FRONTEND_URL`                 | `https://thfat-edu.vn` |
| GitHub variable `NEXT_PUBLIC_SITE_URL`                             | `https://thfat-edu.vn` |
| Firebase Console, Authentication, Settings, **Authorized domains** | `thfat-edu.vn`         |
| Turnstile (nếu bật), hostname của widget                           | `thfat-edu.vn`         |

`FRONTEND_URL` không có dấu `/` cuối và phải khớp chính xác (CORS so khớp chính xác). Sai giá trị này thì ứng dụng vẫn chạy (cùng origin) nhưng mọi request cross-origin vào BE bị chặn. Thiếu domain trong Firebase Authorized domains thì **đăng nhập bị chặn**.

## Quyền của token CI

Khi `wrangler deploy` có `routes` kiểu `custom_domain`, Cloudflare kiểm tra và đảm bảo domain gắn đúng Worker, nên token `CLOUDFLARE_API_TOKEN` cần thêm quyền trên **zone `thfat-edu.vn`**:

- Zone, **Zone**, Read
- Zone, **Workers Routes**, Edit
- Zone, **DNS**, Edit

Thêm các quyền này **trước khi merge**, nếu không bước deploy FE trong CD sẽ báo lỗi quyền. Hãy chọn đúng zone thay vì "All zones".

## `www.thfat-edu.vn`

Đừng phục vụ app ở cả `www` và domain gốc (hai origin khác nhau làm cookie và CORS lệch). Tạo redirect:

1. Cloudflare Dashboard, zone `thfat-edu.vn`, **DNS**, thêm record `A` tên `www`, nội dung `192.0.2.1`, bật **Proxied** (record giả để Cloudflare nhận request).
2. **Rules**, **Redirect Rules**, tạo rule: nếu hostname bằng `www.thfat-edu.vn` thì chuyển hướng động (301) tới `concat("https://thfat-edu.vn", http.request.uri.path)`, giữ query string.

## `workers.dev`

URL `workers.dev` và URL preview của từng phiên bản đã tắt (`workers_dev: false`, `preview_urls: false` trong `thfat-edu-fe/wrangler.jsonc`), nên domain riêng là origin công khai duy nhất. Nếu cần bật lại để gỡ lỗi khi domain gặp sự cố, đặt `workers_dev` thành `true` rồi deploy.

## Nếu người dùng chưa vào được ngay sau khi đổi nameserver

Router, nhà mạng hoặc trình duyệt có thể còn giữ kết quả "không tồn tại" cũ trong một thời gian. Xoá cache DNS (`ipconfig /flushdns`, `chrome://net-internals/#dns`), thử bằng mạng khác hoặc đổi DNS sang `1.1.1.1`.
