# Mã học sinh bất biến, không chứa thông tin lớp

Student Code có dạng `VSAT-<năm đăng ký>-<STT>` (ví dụ `VSAT-2025-0042`), cấp ngay khi User được tạo và không bao giờ đổi. Lớp học (Class) nằm ở một quan hệ riêng (Class Enrollment, có lịch sử), không nằm trong mã. Ta bỏ phương án `VSAT-<năm học>-<lớp>-<STT>` vì học sinh chưa có lớp sẽ không có mã, và đổi lớp sẽ đổi mã, làm lệch Certificate, bảng điểm và thông tin đã gửi phụ huynh.

## Considered Options

- `VSAT-2025-12A-007` (mã theo lớp): nhìn mã biết lớp, nhưng mã đổi theo lớp và học sinh chưa xếp lớp thì chưa có mã.
- `VSAT-2025-12-0042` (mã kèm khối): khối hiếm đổi nhưng vẫn có thể sai (thí sinh tự do, nhập sai), nên không bất biến thật sự.

## Consequences

- STT cấp bằng bộ đếm nguyên tử theo năm trong giao dịch tạo User, có thể có khoảng trống; cột `student_code` có unique index.
- Lọc và báo cáo theo lớp đi qua Class Enrollment, không parse từ mã.
- Tiền tố `VSAT-` dùng chung với Exam Code (`VSAT-0001`); hai mã khác dạng nên không xung đột.
