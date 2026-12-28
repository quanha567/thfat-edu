# Chủ đề lễ hội

Status: needs-triage

## Vấn đề

App chỉ có một giao diện quanh năm. Muốn tạo không khí trong các dịp lễ để học sinh thấy app được chăm chút.

## Mục tiêu

Giao diện đổi theo mùa lễ, admin đặt lịch mà không cần sửa code.

Ngoài phạm vi: huy hiệu, sự kiện, bảng xếp hạng riêng, đề thi hoặc bài viết theo dịp lễ, theme tối, admin tự tải hình, người dùng tự tắt chủ đề, popup hoặc dải thông báo.

## Thiết kế đã chốt

### Thay đổi giao diện

- Đổi nền và hình minh họa ở hero, đầu trang (`PageHero`), footer; thêm lời chúc.
- Tết: nền đỏ, chữ kem và vàng, đèn lồng, bao lì xì, cành mai và đào (yêu cầu sau khi xem bản đầu nền hồng nhạt).
- Giữ nguyên màu nút chính, link và focus.
- Áp dụng cho: trang chủ, đăng nhập, thanh điều hướng, footer, các trang dùng `PageHero`, và trang vinh danh (đầu trang riêng).
- Không áp dụng cho: phòng thi, khu vực admin.

### Lịch và điều khiển (admin)

- Mỗi chủ đề có ngày bắt đầu và ngày kết thúc do admin nhập.
- Có công tắc tắt khẩn.
- Lịch trùng nhau thì không cho lưu, báo rõ chủ đề đang trùng. Mỗi thời điểm có tối đa một chủ đề.
- Nút "Xem trước" mở trang chủ với chủ đề đã chọn, chỉ admin thấy.

### Lời chúc

- Mỗi chủ đề có câu mặc định, admin sửa được.
- Hiện ở hero trang chủ và trang đăng nhập.

### Hiệu ứng

- Hạt rơi (hoa, tuyết) chỉ ở hero trang chủ, ít hạt, chạy vài giây rồi dừng.
- Tắt dưới `prefers-reduced-motion`.

### Hình

- Ảnh AI cho hero: agent viết prompt, chủ sở hữu tạo và chọn ảnh.
- SVG cho hoa, lá và hạt rơi.

## Giả định (đã trình bày và được chấp nhận)

- Ngày tính theo giờ Việt Nam (`Asia/Ho_Chi_Minh`), gồm cả ngày bắt đầu và ngày kết thúc.
- Chưa đặt lịch thì dùng giao diện thường.
- Bật hoặc tắt (kể cả tắt khẩn) có thể trễ vài phút do trang công khai được cache.

## Ràng buộc từ quy ước hiện có

- Chỉ giao diện sáng (ADR 0008).
- Màu đi qua token trong `globals.css`, không hardcode (ADR 0001).
- Cặp chữ/nền đạt WCAG 2.2 AA, thêm vào `tokens-contrast.test.ts` (ADR 0009).
- Logo màu chỉ đặt trên Logo-safe Surface (ADR 0003).
- Mỗi chủ đề có mẫu trên trang `/design`.
- Ảnh theo ngân sách hiệu năng trong `docs/DESIGN_PRINCIPLES.md`.

## Thứ tự làm

1. Khung chung và chủ đề Tết Nguyên đán, chạy được từ cuối tháng 1/2027 (Tết khoảng 6/2/2027).
2. Sau đó: 20/11, 2/9 cùng 30/4 – 1/5, mùa thi THPT, Noel.

Đợt 2 đã dựng (27/12/2026): 30/4–1/5 và 2/9 là hai chủ đề riêng để đặt được hai lịch, dùng chung hình (nền đỏ, sao, sen). 20/11 nền hồng mận với hoa cúc; mùa thi nền xanh ngọc với hoa phượng; Noel nền xanh thông. Cả đợt dùng SVG, chưa có ảnh AI.

## Tiêu chí hoàn thành đợt 1

- Admin đặt lịch Tết, đến ngày thì giao diện Tết tự hiện ở đúng các trang, hết ngày thì tự trở lại bình thường.
- Công tắc tắt khẩn đưa app về giao diện thường.
- Lưu lịch trùng bị từ chối.
- Phòng thi và admin không đổi.
- Xem được ở 360, 768, 1280; test tương phản và `no-hardcoded-colors` đạt.
