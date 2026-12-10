# Xem đáp án bài thi (Answer review)

Status: ready-for-agent

Kết quả buổi grilling. Cho học sinh xem lại đáp án đúng, đáp án đã chọn và lời giải của bài đã nộp; giáo viên/admin xem được bài của học sinh.

## Dữ liệu

- Thêm `quizzes.allowAnswerReview` (boolean, not null, mặc định `false`, áp cho cả đề cũ).
- **Xóa** `quizzes.show_explanation_policy` bằng migration.
- Xóa `showExplanationPolicy` khỏi settings (model, service, schema, test), `EXPLANATION_OPTIONS`, và phần chọn chính sách trong `ResultRulesCard`; sửa chú thích "Đề thi có quy chế riêng…" cho khớp.

## Backend

Endpoint dùng chung `GET /attempts/:attemptId/review`.

| Người xem | Điều kiện                                                                                                            |
| --------- | -------------------------------------------------------------------------------------------------------------------- |
| Học sinh  | Chủ attempt, attempt `submitted`, đề `allowAnswerReview = true`, không có attempt `in_progress` của đề đó            |
| Giáo viên | Học sinh thuộc lớp họ dạy (`class_teachers`, `lead` hoặc `assistant`), attempt `submitted`. Không phụ thuộc công tắc |
| Admin     | Mọi học sinh, attempt `submitted`. Không phụ thuộc công tắc                                                          |

- Lỗi: 403 RFC 7807 với `detail` nêu lý do (công tắc tắt, đang làm lần thi lại, không có quyền). 404 khi attempt không tồn tại; FE phân biệt được với "chưa nộp bài".
- Chỉ trả `correctAnswer`, `acceptableAnswers`, `explanation` khi người xem được phép. Công tắc đọc trực tiếp mỗi lần gọi, hiệu lực tức thì.
- Mỗi câu con trả: đáp án đã chọn, đáp án đúng, đúng/sai/bỏ trống, `pointsEarned`/`points`, `explanation` (có thể trống), `isFlagged`. Thêm `viewer` (`owner` | `staff`) và thông tin học sinh.
- `showScoreImmediately` giữ nguyên, chỉ điều khiển điểm ở tổng kết và tiến độ. Review có điểm riêng khi được phép xem (cố ý, ghi ADR ngắn).
- Chỉ admin đổi được `allowAnswerReview`; giáo viên gửi trường này thì 403.

## Frontend

- Một trang review chia theo phần (`true_false`, `group_mcq`, `matching`, `short_answer`); bộ lọc "Chỉ câu sai/bỏ trống"; mục lục nhảy tới câu; màu cộng biểu tượng.
- `short_answer` hiện thêm đáp án chấp nhận được. Không có `explanation` thì chỉ hiện đáp án đúng.
- Áp `content-protection`, chặn in (trang tổng kết giữ nguyên).
- Học sinh: nút "Xem đáp án" **ẩn hẳn** khi công tắc tắt; vào thẳng URL thì hiện trang bị chặn kèm lý do. Nút ở trang tổng kết, `student-exam-card` (lần nộp gần nhất), lịch sử `progress` (từng lần).
- Giáo viên/admin: link từ `recent-attempts-table` theo `attemptId`, kèm biểu ngữ "Bạn đang xem bài của <tên học sinh>".
- Công tắc trong trình soạn đề và form tạo đề, cạnh `showScoreImmediately`. Admin sửa được; giáo viên thấy chỉ đọc kèm "Liên hệ admin".

## Kiểm thử

- Backend (TDD): không lộ đáp án khi công tắc tắt; 403 khi có attempt `in_progress`; chủ attempt; quan hệ lớp của giáo viên; giáo viên không đổi được công tắc.
- Frontend: trạng thái nút, bộ lọc câu sai.

## Ngoài phạm vi

- Danh sách học viên theo lớp làm điểm vào cho giáo viên.
- Hạn chót / giờ đóng đề; mặc định công tắc cấp hệ thống; thao tác hàng loạt.
- Log và thông báo cho học sinh khi nhân viên xem bài.
- Xuất/in đáp án.

## Rủi ro chấp nhận

- Học sinh còn lượt thi vẫn xem đáp án rồi thi lại (admin chủ động bật công tắc).
- Review lộ điểm khi `showScoreImmediately` tắt.

## Thứ tự làm

1. Migration + gỡ `showExplanationPolicy`.
2. Backend review endpoint (TDD) + quyền đổi công tắc.
3. Frontend: công tắc ở trình soạn đề, trang review, các điểm vào.
