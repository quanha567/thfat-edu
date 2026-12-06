---
status: accepted
---

# Màu hành động sáng hơn (`primary-600`) và chỉ có giao diện sáng

Nút chính, link và focus chuyển từ `primary-700` sang `primary-600`, được làm sáng thành `oklch(0.52 0.23 260)` (≈ `#005AE9`) để gần xanh trong thiết kế trang chủ mới. `primary-700` trở lên chỉ còn dùng cho chữ và nhấn mạnh. Chỉ có giao diện sáng; không làm theme tối. Thay thế phần "giữ cobalt đậm `--primary-700` làm màu chính" và câu về dark mode trong ADR 0003 (bảng gold, neutral, cyan và quy tắc Logo-safe Surface của ADR 0003 vẫn giữ nguyên).

Trạng thái triển khai: đã áp dụng trong `globals.css` (`--primary-600`, `--primary`, `--ring`) và thêm cặp kiểm tra vào `tokens-contrast.test.ts`. `primary-500` giữ nguyên (`oklch(0.57 0.24 256)`) vì `navbar-auth-action` đang dùng chữ trắng trên nền này và hạ sáng nó sẽ làm tụt dưới 4,5:1.

## Considered Options

**A — Giữ `primary-700` làm màu hành động:** an toàn về tương phản (9,5:1) nhưng trông nặng và tối so với thiết kế mới, trái mục tiêu giao diện chuyên nghiệp, hiện đại.

**B — `primary-600` sáng hơn, `oklch(0.52 0.23 260)` (chosen):** tương phản với chữ trắng 5,75:1 và 5,51:1 trên `neutral-50`, đạt AA có dư. Bước sáng hơn (`0.56`) chỉ đạt 4,87:1, quá sát ngưỡng 4,5:1, loại.

**C — Đổi hẳn bảng màu thương hiệu:** loại vì logo vẫn dùng cobalt (xem ADR 0003, phương án C).

**Theme tối, làm ngay:** loại. Thiết kế mới có nút đổi sáng/tối nhưng nhân đôi phạm vi và kéo dài việc ra trang chủ; code đã khai báo `color-scheme: only light`. Token viết kiểu semantic nên có thể thêm sau mà không sửa component.

## Consequences

- Chữ trắng trên `primary-500` hoặc sáng hơn không đạt AA cho chữ nhỏ; chỉ dùng cho mảng trang trí hoặc chữ lớn.
- `primary-600` vẫn là bậc trung bình, nên quy tắc "không đặt logo màu lên `primary-600…800`" vẫn đúng.
- Nút đổi sáng/tối không có trong giao diện; mockup có nút này chỉ để tham khảo.
