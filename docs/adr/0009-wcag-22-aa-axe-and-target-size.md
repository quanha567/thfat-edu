---
status: accepted
---

# WCAG 2.2 AA kiểm tra bằng axe, và vùng bấm tối thiểu 44px

ADR 0003 đã đặt WCAG 2.2 AA làm cổng bắt buộc cho cặp màu semantic (`tokens-contrast.test.ts`). ADR này mở rộng cổng đó ra toàn bộ giao diện: thêm test `axe` tự động cho các trang chính vào CI, và quy định vùng bấm tối thiểu **44 × 44px**, nghiêm hơn mức 24px của WCAG 2.2 SC 2.5.8, vì học sinh dùng điện thoại. Chi tiết checklist nằm ở `docs/DESIGN_PRINCIPLES.md` §7.

## Considered Options

**A — Chỉ ghi thành tiêu chuẩn viết:** không có gì ngăn tái phạm, và hiện chưa có test accessibility nào ngoài tương phản màu.

**B — Thêm test `axe` và mở rộng test tương phản (chosen):** bắt được phần lớn lỗi máy phát hiện được (nhãn thiếu, thứ bậc tiêu đề, `alt`, tương phản) với chi phí thấp.

**C — B cộng checklist thủ công bắt buộc trước mỗi lần ra mắt:** cân nhắc lại khi có nhân sự kiểm thử; hiện chỉ khuyến nghị cho lần ra mắt lớn.

## Consequences

- `axe` chỉ bắt được một phần lỗi accessibility; bàn phím, thứ tự focus và trình đọc màn hình vẫn phải duyệt thủ công cho thay đổi lớn.
- CI cần môi trường duyệt (jsdom hoặc trình duyệt thật) để chạy `axe`; chọn công cụ khi triển khai.
- Vùng bấm 44px làm các thành phần dày đặc (bảng câu hỏi trong phòng thi) phải được thiết kế lại cho khớp.
