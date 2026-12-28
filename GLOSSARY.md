# ThFat Edu

Nền tảng luyện thi & thi thử trực tuyến môn Hóa học dành cho học sinh lớp 12 và thí sinh tự do, xây dựng theo phương pháp và lộ trình của Thầy Fat.

## Language

**Design System**:
Tập hợp token, component, và hướng dẫn sử dụng tạo nên ngôn ngữ visual nhất quán của ThFat Edu. Bao gồm CSS token layer, branded components, và trang `/design`.
_Avoid_: UI kit, component library, style guide

**Token**:
Một CSS custom property (`--property-name`) mang giá trị nguyên thủy (màu sắc, khoảng cách, font-size) và được dùng thống nhất xuyên suốt codebase thay vì hardcode giá trị.
_Avoid_: variable, CSS variable, design variable

**Primitive Token**:
Token ở lớp thấp nhất định nghĩa giá trị cụ thể trong một scale — ví dụ `--primary-500: oklch(0.57 0.24 256)`. Không nên dùng trực tiếp trong component.
_Avoid_: raw token, base token

**Semantic Token**:
Token tham chiếu đến một primitive token và mang ý nghĩa use-case — ví dụ `--color-primary: var(--primary-700)`. Đây là token component nên dùng.
_Avoid_: alias token, reference token

**Primary Scale**:
Dải 11 sắc độ của xanh cobalt đậm thương hiệu (hue ~258, `--primary-50` đến `--primary-950`), dùng làm màu chính trong toàn bộ UI. Bậc nhạt (50–200) có chroma thấp để dùng cho mảng lớn trên nền sáng.

**Neutral Scale**:
Dải 11 sắc độ của màu xám pha xanh nhẹ theo hue thương hiệu (`--neutral-50` đến `--neutral-950`), dùng cho text, border, và background.

**Status Colors**:
Bốn nhóm màu ngữ nghĩa phản hồi trạng thái: `--success-*` (xanh lá), `--warning-*` (vàng amber), `--error-*` (đỏ), `--info-*` (xanh lam hue ~235, chỉ khai báo các bậc đang dùng). Dùng trong feedback UI như thông báo đúng/sai câu trả lời.
_Avoid_: feedback colors, state colors

**Type Scale**:
Hệ thống 9 cấp typography semantic: `display`, `h1`, `h2`, `h3`, `body-lg`, `body`, `body-sm`, `label`, `caption`. Mỗi cấp định nghĩa font-size, font-weight, và line-height.
_Avoid_: font scale, text scale

**Brand Color**:
Màu xanh cobalt sáng `--primary-600` (`oklch(0.52 0.23 260)`, ADR 0008), dùng cho nút chính, link và focus trên nền sáng; `--primary-700` trở lên dùng cho hover, chữ nhấn và tiêu đề. Là màu chính của hệ thống; logo ThFat Edu nằm quanh `--primary-500/600`. Giao diện chỉ có bản sáng, không có theme tối.

**Accent Color**:
Màu gold hue ~70 (vàng cam, lấy từ ngôi sao trong logo), token `--gold-*` và `--highlight`. Chỉ dùng cho thành tích, xếp hạng và điểm nhấn — không dùng cho trạng thái hay nút chính. Làm chữ trên nền sáng phải dùng `--gold-700` trở lên.
_Avoid_: Decorative Color, màu phụ

**Glow Accent**:
Màu cyan (`--cyan-300/400/500`), hiệu ứng "hóa học/phát sáng". Chỉ dùng trên hero, auth và các bề mặt tối, không dùng cho UI thông thường.

**Logo-safe Surface**:
Bề mặt mà logo bản màu đọc rõ: nền sáng, hoặc nền rất tối (`--surface-dark`, `--surface-dark-mid`). Không đặt logo màu lên mảng `primary-600…800` (logo chìm); ở đó dùng bản logo viền trắng (`logo-white`).

**Primary on Dark**:
Cặp token `--primary-on-dark` / `--primary-on-dark-foreground` (`primary-400`) cho nút và link trên bề mặt tối cố định (hero, auth, sidebar).

**Elevation**:
Độ nổi của bề mặt. Ưu tiên đổi màu nền; shadow (`--elevation-1…3`) chỉ nhẹ và pha màu `primary-950`.

**Design Page**:
Route `/design` trong Next.js app, hiển thị toàn bộ token và component với visual examples. Là nguồn tham chiếu sống (living docs) cho developer và designer.
_Avoid_: Storybook, style guide page, component playground

**Auth Page**:
Trang xác thực tài khoản (`/login`) với kiến trúc split-screen hiển thị hero visual và form tương tác, dùng framer-motion để xử lý micro-interactions và hiệu ứng chuyển cảnh.
_Avoid_: sign-in screen, login view

**Exam Room**:
Màn hình phòng thi trực tuyến với đồng hồ đếm ngược, giao diện tập trung và danh sách câu hỏi trắc nghiệm, mô phỏng kỳ thi thử trên máy tính.
_Avoid_: quiz screen, test page

**Exam Management**:
Khu vực quản trị danh sách đề thi thử, theo dõi số liệu làm bài, tạo mới và cấu hình trạng thái phát hành đề thi trong hệ thống ThFat Edu.
_Avoid_: quiz management, test manager

**Exam Code**:
Định danh rút gọn duy nhất của đề thi (ví dụ `VSAT-0001`), hiển thị trong danh sách quản lý, danh sách học sinh và hỗ trợ tìm kiếm nhanh. Lưu ở cột `quizzes.code`, cấp tuần tự từ sequence `quiz_code_seq` khi tạo đề và không bao giờ đổi.
_Avoid_: exam id, quiz id, mã bài thi

**User**:
Học sinh, giáo viên hoặc quản trị viên tham gia vào nền tảng ThFat Edu.
_Avoid_: Account, client, customer

**Account**:
Phương thức liên kết xác thực (mật khẩu nội bộ hoặc nhà cung cấp OAuth như Google) gắn với một User.
_Avoid_: Profile, user credentials

**Guest**:
Người truy cập chưa đăng nhập. Chỉ xem được nội dung công khai (trang chủ, bài viết, chuyên mục, bảng xếp hạng) và không được vào phần thi thử.
_Avoid_: Anonymous user, visitor, khách vãng lai

**Invite Code**:
Mã dùng một lần do quản trị viên phát hành, gửi cho Guest dưới dạng link mời; Guest bấm link để tạo một User có vai trò Student. Giáo viên và quản trị viên không đăng ký bằng mã mà do quản trị viên tạo thủ công. Hiện là đường tự đăng ký duy nhất: Guest không có mã thì không tự tạo được User. Mã hết hạn, đã dùng hoặc bị thu hồi thì không còn hiệu lực.
_Avoid_: Referral code, registration key, mã kích hoạt

**Welcome Email**:
Thư gửi một lần cho User ngay khi tài khoản được tạo, dù qua Invite Code hay do quản trị viên tạo. Báo tài khoản đã sẵn sàng (Student thấy thêm Student Code). Với tài khoản do quản trị viên tạo, thư có nút để User tự đặt mật khẩu. Không bao giờ chứa mật khẩu. Hiển thị là "Email chào mừng"; quản trị viên được tắt khi tạo tài khoản, còn đường Invite Code luôn gửi.
_Avoid_: Activation email, mail kích hoạt, verification email, mail xác minh

**Session**:
Phiên đăng nhập của một User, có thời hạn 7 ngày kể từ lúc đăng nhập. Hết hạn hoặc bị đăng xuất thì User trở lại là Guest.
_Avoid_: Token, login state

**Optional Auth**:
Cách một nội dung công khai phục vụ cả Guest lẫn User đã đăng nhập: Guest xem bản chung, User có Session xem thêm phần riêng của mình (ví dụ thứ hạng cá nhân trên bảng xếp hạng).
_Avoid_: Soft auth, anonymous-friendly

**Student**:
User có vai trò học sinh, là người duy nhất làm bài thi thử. Hiển thị trên giao diện là "Học sinh".
_Avoid_: Learner, trainee

**Bảng vinh danh (Leaderboard)**:
Bảng xếp hạng học sinh theo **từng đề thi**, công khai cho Guest; User có Session thấy thêm hạng của mình. Mỗi học sinh một dòng, lấy lượt làm có điểm cao nhất của đề; xếp theo điểm cao → làm nhanh → nộp sớm. Chỉ tính Student đang hoạt động và bài có trả lời ít nhất một câu. Không có bảng tổng theo tuần/tháng. Với Guest, tên học sinh được rút gọn (ví dụ "Nguyễn T. Công") và không hiện trường; User có Session thấy thông tin đầy đủ. Tên hiển thị thống nhất là "Bảng vinh danh".
_Avoid_: Bảng xếp hạng, bảng vàng, ranking, bảng tổng điểm

**Student Code**:
Mã định danh bền của một Student, dạng `VSAT-<năm đăng ký>-<STT>` (ví dụ `VSAT-2025-0042`). Cấp ngay khi User được tạo, không bao giờ đổi, kể cả khi Student chuyển lớp hay lên năm học mới. Không chứa thông tin lớp. STT tăng dần trong từng năm đăng ký.
_Avoid_: mã lớp, student id, mã số học sinh

**Class**:
Nhóm học sinh do Thầy Fat dạy (hiển thị "Lớp học"), có mã lớp theo quy ước `<khối><nhóm>` như `12A`, `TD1`. Khác với khối lớp (12) và lớp ở trường của học sinh; học sinh nhiều trường có thể chung một Class. Do quản trị viên tạo và quản lý.
_Avoid_: Grade, khối, lớp ở trường, course

**Class Enrollment**:
Việc xếp một Student vào một Class. Mỗi Student có tối đa một Class Enrollment đang hoạt động; các lần xếp lớp trước được giữ làm lịch sử. Student chưa được xếp thì chưa thuộc Class nào.
_Avoid_: Registration, gán lớp

**Class Teacher**:
Teacher được quản trị viên gán vào một Class với vai trò giáo viên chính hoặc trợ giảng. Một Class có nhiều Class Teacher, một Teacher dạy được nhiều Class. Class Teacher chỉ xem được Class của mình, không sửa.
_Avoid_: giáo viên chủ nhiệm, homeroom teacher

**Class Session**:
Một buổi học lặp hàng tuần của Class: thứ trong tuần, giờ bắt đầu, giờ kết thúc và địa điểm hoặc link học (tùy chọn). Các Class Session của một Class hợp thành thời khóa biểu của lớp đó; hai buổi của cùng một Class không được trùng giờ.
_Avoid_: lesson, buổi học cụ thể theo ngày, lịch thi

**Schedule**:
Lịch học hàng tuần của một User: Student thấy các Class Session của Class hiện tại, Teacher thấy các Class Session của mọi Class được gán.
_Avoid_: thời khóa biểu cá nhân, calendar

**Mock Exam**:
Đề thi thử mà Student làm trong Exam Room. Bắt buộc đã đăng nhập mới xem danh sách, bắt đầu, nộp bài và xem kết quả.
_Avoid_: Quiz, test, bài kiểm tra

**Exam Policy**:
Bộ quy tắc về số lần làm bài, cách tính điểm khi thi nhiều lần, thời gian nghỉ giữa các lần, thời điểm công bố điểm và thời điểm xem lời giải. Có một Exam Policy mặc định toàn hệ thống do quản trị viên đặt.
_Avoid_: Exam settings, quy định thi, cấu hình đề

**Exam Policy Override**:
Giá trị riêng của một Mock Exam cho một quy tắc trong Exam Policy; khi có thì thắng giá trị mặc định toàn hệ thống. Đổi Exam Policy mặc định có hiệu lực ngay với mọi Mock Exam không có override.
_Avoid_: Quiz setting, cấu hình riêng

**Chấm lại**:
Tính lại điểm các bài đã nộp khi quản trị viên đổi đáp án của Mock Exam đã có người làm. Điểm có thể tăng hoặc giảm; bảng vinh danh và phiếu điểm đổi theo. Đề đã có bài làm thì chỉ sửa được chữ và đáp án, không thêm, xoá hay đổi dạng câu và ý.
_Avoid_: re-grade, chấm phúc khảo

**Site Info**:
Thông tin nhận diện và liên hệ của ThFat Edu hiển thị công khai cho mọi người (tên site, slogan, email liên hệ, liên kết mạng xã hội). Do quản trị viên chỉnh ở trang Cấu hình.
_Avoid_: Site settings, thông tin chung
