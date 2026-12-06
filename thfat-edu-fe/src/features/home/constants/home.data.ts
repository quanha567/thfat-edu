export type TNavigationItem = {
  label: string;
  href: string;
  /** Chỉ hiện với User đã đăng nhập. */
  requiresAuth?: boolean;
};

export type THomeIconName =
  | "Ticket"
  | "Timer"
  | "Trophy"
  | "FileCheck"
  | "CalendarDays"
  | "BarChart3"
  | "Target"
  | "Layers"
  | "Lightbulb";

type TStepItem = {
  /** Ảnh 3D thay cho icon Lucide khi có (public/images/home). */
  imageSrc?: string;
  id: string;
  title: string;
  description: string;
  iconName: THomeIconName;
};

type TFaqItem = {
  id: string;
  question: string;
  answer: string;
};

export const HOME_NAV_LINKS: TNavigationItem[] = [
  { label: "Trang chủ", href: "/" },
  { label: "Thi thử", href: "/exams" },
  { label: "Bảng vinh danh", href: "/leaderboard" },
  { label: "Bài viết", href: "/articles" },
  { label: "Lịch học", href: "/schedule", requiresAuth: true },
];

export const HOME_HERO_DATA = {
  /**
   * Các câu slogan luân phiên ở tiêu đề hero; câu đầu cũng là tiêu đề cho trình đọc màn hình. Mỗi
   * câu hai dòng.
   */
  slogans: [
    ["Ôn luyện có trọng tâm", "Vững vàng môn Hóa"],
    ["Học đúng trọng tâm", "Luyện đúng dạng đề"],
    ["Kèm sát đến khi hiểu", "Tự tin vào phòng thi"],
    ["Học chắc bản chất", "Vững vàng phòng thi"],
  ] satisfies [string, string][],
  description: "Luyện đề V-SAT môn Hóa trên đề thi thử có bấm giờ, chấm điểm ngay và xếp hạng.",
  accountHint: "Tài khoản được cấp qua link mời của Thầy Fat.",
};

export const HOME_STEPS: TStepItem[] = [
  {
    id: "account",
    title: "Nhận tài khoản từ Thầy Fat",
    description: "Thầy Fat gửi link mời qua email. Bạn bấm vào link để kích hoạt tài khoản.",
    iconName: "Ticket",
    imageSrc: "/images/home/step-account.webp",
  },
  {
    id: "exam",
    title: "Thi thử như thi thật",
    description: "Làm bài với đồng hồ đếm ngược thật, trên giao diện chỉ có đề và bảng câu hỏi.",
    iconName: "Timer",
    imageSrc: "/images/home/step-exam.webp",
  },
  {
    id: "result",
    title: "Xem điểm và bảng vinh danh",
    description: "Nộp bài là có điểm ngay, kèm vị trí của bạn trên bảng vinh danh.",
    iconName: "Trophy",
    imageSrc: "/images/home/step-result.webp",
  },
];

export const HOME_METHOD_DATA = {
  title: "Phương pháp của Thầy Fat",
  principles: [
    {
      id: "focus",
      title: "Học đúng trọng tâm",
      description: "Bỏ phần lý thuyết thừa, chỉ giữ chuyên đề cốt lõi của kỳ thi.",
      iconName: "Target",
      imageSrc: "/images/home/method-focus.webp",
    },
    {
      id: "practice",
      title: "Luyện đúng dạng đề",
      description: "Làm các dạng câu hỏi theo đúng cấu trúc đề thi thật.",
      iconName: "Layers",
      imageSrc: "/images/home/method-practice.webp",
    },
    {
      id: "understand",
      title: "Kèm sát đến khi hiểu",
      description: "Hiểu vì sao phản ứng xảy ra, không học thuộc lòng.",
      iconName: "Lightbulb",
      imageSrc: "/images/home/method-understand.webp",
    },
  ] satisfies TStepItem[],
};

export const HOME_FAQ: TFaqItem[] = [
  {
    id: "account",
    question: "Làm sao để có tài khoản?",
    answer:
      "Tài khoản được cấp qua link mời do Thầy Fat gửi. Nếu bạn chưa nhận được link, hãy liên hệ qua email hoặc mạng xã hội ở cuối trang.",
  },
  {
    id: "attempts",
    question: "Tôi có thể làm một đề mấy lần?",
    answer:
      "Số lần làm bài và thời gian nghỉ giữa các lần được quy định riêng cho từng đề. Bạn xem thông tin này ở trang đề thi trước khi bắt đầu.",
  },
  {
    id: "after-submit",
    question: "Sau khi nộp bài tôi xem được gì?",
    answer:
      "Bạn xem được điểm số, số câu đúng, số câu sai và vị trí trên bảng vinh danh. Lời giải chi tiết được mở theo quy định của từng đề.",
  },
  {
    id: "timeout",
    question: "Hết giờ mà chưa nộp thì sao?",
    answer:
      "Hệ thống tự động thu bài và chấm điểm dựa trên các câu bạn đã trả lời. Đồng hồ được tính ở máy chủ nên không thể kéo dài thời gian.",
  },
  {
    id: "mobile",
    question: "Dùng được trên điện thoại không?",
    answer:
      "Được. Bạn có thể làm bài trên điện thoại, máy tính bảng hoặc máy tính. Nên thi thử trên máy tính để giống phòng thi nhất.",
  },
  {
    id: "formula",
    question: "Công thức hóa học hiển thị có đúng không?",
    answer:
      "Đề thi dùng bộ hiển thị công thức chuyên cho Hóa học, nên công thức, ion và phương trình phản ứng hiển thị đúng chỉ số trên, chỉ số dưới.",
  },
];

export const HOME_CTA_DATA = {
  title: "Làm thử một đề V⁠-⁠SAT ngay hôm nay",
  guestDescription: "Đăng nhập bằng tài khoản Thầy Fat cấp và vào làm đề.",
  studentDescription: "Chọn một đề và bắt đầu làm bài.",
};

export const HOME_FOOTER_LINKS = [
  { label: "Trang chủ", href: "/" },
  { label: "Thi thử", href: "/exams" },
  { label: "Bảng vinh danh", href: "/leaderboard" },
  { label: "Bài viết", href: "/articles" },
  { label: "Liên hệ", href: "/#faq" },
];
