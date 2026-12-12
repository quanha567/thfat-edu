# Trang chi tiết học sinh ở admin (Student detail)

Status: ready-for-agent

Kết quả buổi grilling. Trang giúp admin theo dõi học lực của một Student: xem hồ sơ, tiến trình luyện đề, toàn bộ lượt làm bài, rồi mở xem đáp án từng lượt.

## Phạm vi

- Route `/admin/students/[id]`. Chỉ admin. Viết API sao cho sau này mở được cho giáo viên (học sinh thuộc lớp mình dạy), nhưng đợt này không làm.
- Đường vào: bấm vào học sinh ở bảng Người dùng, danh sách học sinh trong Lớp học, và bảng lượt làm gần đây trên Dashboard (Dashboard cũng cho giáo viên xem, nên link chỉ hiện với admin). Không thêm mục sidebar.
- Ngoài phạm vi: giáo viên xem, lịch sử xếp lớp, so sánh với lớp hoặc thứ hạng, ghi chú của giáo viên, email phụ huynh, xuất báo cáo.

## Bố cục

- Thẻ hồ sơ ở trên: mã học sinh, lớp hiện tại, trường, ngày sinh, SĐT phụ huynh, email, trạng thái.
- Thao tác: sửa hồ sơ, đặt lại mật khẩu, khóa/mở khóa. Dùng lại các hộp thoại của `features/users`, không viết mới.
- Hai tab, lưu trên URL (`nuqs`): "Tiến trình" và "Lịch sử làm bài".

## Tab "Tiến trình"

- Cùng quy tắc dữ liệu với `/progress` (xem `.scratch/progress-tracking/spec.md`): heatmap 26 tuần, 10 đề gần nhất, mỗi đề một điểm theo `scorePolicy`, điểm từng phần, `examCount` và `activeDays`.
- Khác duy nhất: admin thấy cả điểm chưa công bố.
- Dùng chung component biểu đồ với `/progress`, không viết bản thứ hai.

## Tab "Lịch sử làm bài"

- Mọi lượt của học sinh, gồm `in_progress`, `abandoned` và lượt nộp không trả lời câu nào, có nhãn trạng thái. Biểu đồ ở tab Tiến trình vẫn loại các lượt này.
- Cột: mã đề, tên đề, ngày giờ nộp, thời gian làm, số câu đã trả lời, điểm, trạng thái. Admin thấy mọi điểm.
- Mới nhất ở trên, phân trang phía server (`{ items, total, page, limit }`), một ô tìm theo tên hoặc mã đề. Không lọc theo ngày, không sắp xếp theo cột.
- Chỉ lượt `submitted` mới bấm được, mở `/exams/[id]/review/[attemptId]` (trang này đã cho admin xem và có nút "Quay lại").

## Trường hợp đặc biệt

- Học sinh bị khóa hoặc xóa mềm vẫn xem được, có nhãn trạng thái. Tài khoản đã xóa chỉ còn nút khôi phục.
- Id không tồn tại hoặc không phải Student: "Không tìm thấy học sinh".

## Ghi chú kỹ thuật

- Backend làm theo TDD.
- `GET /users/:id` đã trả hồ sơ và `currentClass`.
- Tái dùng `ProgressService.getProgress`; hiện nó ẩn điểm theo `scoreVisible`, nên cần tuỳ chọn cho người xem là nhân viên.
- Chưa có API liệt kê lượt làm theo học sinh, cần thêm.
