# Theo dõi quá trình luyện đề (Progress tracking)

Status: ready-for-agent

Kết quả buổi grilling. Hiện thực hoá khối minh họa "Theo dõi quá trình luyện đề" trên homepage (`features/home/components/analytics-preview.tsx`) thành tính năng thật cho học sinh.

## Phạm vi

- Người dùng: chỉ Student, tự xem tiến trình của chính mình.
- Ngoài phạm vi: giáo viên/admin xem học sinh, so sánh với lớp, chuỗi ngày liên tiếp, bộ lọc số đề, dashboard summary.

## Quy tắc dữ liệu

- Chỉ tính lượt đã chốt (nộp tay hoặc tự nộp khi hết giờ) và có ít nhất một câu trả lời. Loại `abandoned` và lượt trống (cùng quy tắc Bảng vinh danh).
- **Heatmap**: đếm mọi lượt đã nộp mỗi ngày, ngày theo `Asia/Ho_Chi_Minh`, 26 tuần gần nhất, mỗi cột một tuần thứ 2 → chủ nhật.
- **Xu hướng**: 10 đề gần nhất, mỗi đề một điểm. Điểm đại diện = lượt được `scorePolicy` của Exam Policy chọn (tôn trọng Exam Policy Override), xếp theo thời điểm nộp.
- **Điểm từng phần**: theo `quizSections.sectionType` (`true_false`, `group_mcq`, `matching`, `short_answer`), cộng `exam_answers.points_earned`. Vẽ theo % điểm tối đa của phần; nhãn/tooltip hiện điểm thô ("38/54"). Đề thiếu một loại phần: để trống, không vẽ 0.
- **Công bố điểm**: đề chưa được công bố điểm theo Exam Policy chỉ hiện "đã làm", không hiện điểm/điểm từng phần. Heatmap vẫn tính lượt đó.
- **Summary**: `examCount` (số đề khác nhau đã làm) và `activeDays` (số ngày có luyện trong 26 tuần).

## Backend (`thfat-edu-be`), TDD

- Module mới `progress` (4 file). Endpoint `GET /me/progress`, chỉ Student, không nhận `userId` từ client.
- Trả `{ activity, trend, summary }`.
- Test-first cho: (1) gom lượt theo ngày giờ VN (23:30 và 00:30 là hai ngày khác nhau); (2) chọn điểm đại diện theo `scorePolicy`; (3) loại lượt trống/abandoned; (4) ẩn điểm khi chưa công bố.
- Đọc `analytics.service.ts` và `attempts.service.ts` trước để dùng lại logic điểm/policy, không viết trùng.

## Frontend (`thfat-edu-fe`)

- Trang `/progress` trong menu học sinh; Thin Page; hook React Query ở `features/progress/hooks/`.
- Chuyển `ActivityHeatmap`, `PartTrends` từ `features/home/components/` lên `src/components/`, nhận dữ liệu qua props. Homepage truyền dữ liệu mẫu, `/progress` truyền dữ liệu thật.
- Trạng thái rỗng: 0 đề → heatmap trống + lời mời "Làm đề đầu tiên" (link danh sách Mock Exam); 1 đề → hiện điểm dạng số + "Làm thêm đề để thấy xu hướng"; ≥ 2 đề → vẽ đường.
- A11y (ADR 0009): mỗi biểu đồ kèm bảng `sr-only` (heatmap tóm tắt theo tuần); tooltip khi hover và khi chạm; không bắt buộc focus từng ô.
- Homepage: giữ dữ liệu mẫu, bỏ nhãn "Sắp ra mắt", thêm nút tới `/progress` cho học sinh đã đăng nhập; không hiện dữ liệu cá nhân trên homepage.
- Kiểm tra bằng mắt ở 360 / 768 / 1280; chạy `no-hardcoded-colors.test.ts`. Không viết test UI riêng.

## Mặc định kỹ thuật (tự chọn khi làm)

- Số mức màu và ngưỡng heatmap; cách xếp 26 tuần ở 360px.
- Thêm thuật ngữ vào `GLOSSARY.md` (ví dụ "Tiến trình luyện đề").
