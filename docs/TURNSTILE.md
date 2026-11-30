# Cloudflare Turnstile (chống bot cho đăng nhập và đăng ký)

Turnstile là CAPTCHA của Cloudflare, miễn phí. Hệ thống dùng nó cho hai route nhạy cảm của BE:

| Route              | `action`   | Vì sao                                                                  |
| :----------------- | :--------- | :---------------------------------------------------------------------- |
| `POST /auth/login` | `login`    | Chặn bot tạo phiên đăng nhập hàng loạt                                  |
| `POST /register`   | `register` | Chặn dò mã mời và tạo tài khoản hàng loạt (route này tạo user Firebase) |

FE hiển thị widget ở chế độ `interaction-only` (thường chạy ngầm, chỉ hiện khi cần người dùng thao tác). BE kiểm tra token với Cloudflare (`siteverify`), và token phải sinh ra đúng `action`, nên token của form đăng nhập không dùng lại được cho form đăng ký.

## Giới hạn cần biết

Turnstile **không** chặn việc dò mật khẩu trực tiếp vào Firebase: FE đăng nhập Firebase bằng khóa API công khai trước khi gọi BE, nên kẻ tấn công có thể gọi thẳng Firebase mà không qua form. Lớp bảo vệ ở đó là cơ chế giới hạn của chính Firebase Authentication. Turnstile bảo vệ BE (tạo phiên, đăng ký, dò mã mời).

## Bật Turnstile

Bật cả hai đầu **cùng lúc**, nếu chỉ bật một đầu thì không đăng nhập được:

- Chỉ đặt secret ở BE mà FE chưa có site key: BE đòi token nhưng FE không gửi, mọi lần đăng nhập và đăng ký đều bị `403`.
- Chỉ đặt site key ở FE: widget hiện nhưng BE không kiểm tra, không có tác dụng bảo vệ.

1. Cloudflare Dashboard, **Turnstile**, **Add widget**. Hostname: thêm hostname của FE (ví dụ `thfat.<subdomain>.workers.dev` hoặc domain riêng). Mode: **Managed**.
2. Lấy **Site Key** và **Secret Key**.
3. Site key (công khai): GitHub, Settings, Secrets and variables, Actions, tab **Variables**, tạo `NEXT_PUBLIC_TURNSTILE_SITE_KEY`.
4. Secret key (bí mật), trong thư mục `thfat-edu-be`:

   ```bash
   bunx wrangler secret put TURNSTILE_SECRET_KEY
   ```

5. Deploy lại (merge hoặc chạy CD) để FE nhúng site key mới. Secret của BE có hiệu lực ngay, nên đặt secret **sau** khi FE đã deploy bản có site key để không có khoảng thời gian bị khoá đăng nhập.

## Tắt Turnstile

Xoá secret của BE (`bunx wrangler secret delete TURNSTILE_SECRET_KEY`): BE ngừng đòi token ngay. Xoá thêm biến `NEXT_PUBLIC_TURNSTILE_SITE_KEY` rồi deploy lại nếu muốn ẩn widget.

## Hành vi khi Cloudflare gặp sự cố

Nếu BE không gọi được `siteverify` (mạng lỗi, timeout 5 giây, hoặc Cloudflare trả lỗi), BE từ chối với `503 TURNSTILE_UNAVAILABLE` thay vì bỏ qua, vì bỏ qua sẽ để bot đi qua đúng lúc dịch vụ có sự cố.

## Thử trên máy local

Cloudflare cung cấp khóa thử nghiệm: site key `1x00000000000000000000AA` (luôn qua) kèm secret `1x0000000000000000000000000000000AA`. Đặt `NEXT_PUBLIC_TURNSTILE_SITE_KEY` trong `thfat-edu-fe/.env` và `TURNSTILE_SECRET_KEY` trong `thfat-edu-be/.env`. Theo mình nhớ, phản hồi của khóa thử nghiệm mang `action` cố định (không phải `login` hay `register`) nên bước kiểm tra `action` của BE có thể từ chối chúng; mình chưa kiểm chứng điều này. Nếu gặp `403`, hãy tạo một widget thật dành cho dev (hostname `localhost`) hoặc bỏ cả hai biến để tắt Turnstile ở local.
