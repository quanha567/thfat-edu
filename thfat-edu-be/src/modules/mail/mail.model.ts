/** Nội dung chữ của Welcome Email. `{{biến}}` được điền lúc render (xem EMAIL_TEMPLATE_VARIABLES). */
export type TEmailTemplate = {
  subject: string;
  signature: string;
  studentNote: string;
  teacherNote: string;
  adminNote: string;
};

export const DEFAULT_EMAIL_TEMPLATE: TEmailTemplate = {
  subject: "Chào mừng {{fullName}} đến với {{siteName}}",
  signature: "Thân mến,\nThầy Fat",
  studentNote:
    "Rất vui được đón bạn vào {{siteName}}. Bạn có thể làm đề thi thử, xem kết quả và theo dõi bảng xếp hạng ngay sau khi đăng nhập.",
  teacherNote:
    "Cảm ơn bạn đã đồng hành cùng {{siteName}}. Tài khoản giáo viên của bạn đã sẵn sàng để sử dụng.",
  adminNote:
    "Tài khoản quản trị của bạn đã sẵn sàng. Bạn có thể đăng nhập để quản lý lớp học, đề thi và người dùng.",
};

export type TMailAddress = { email: string; name: string };

export type TMailMessage = {
  to: string;
  from: TMailAddress;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
};

/** Cổng gửi mail. Bản chạy thật là binding `send_email` của Cloudflare; test dùng bản giả. */
export type TMailSender = {
  send: (message: TMailMessage) => Promise<void>;
};

/** Binding `send_email` của Cloudflare Email Service (`env.EMAIL.send(...)`). */
export type TMailBinding = {
  send: (message: {
    to: string;
    from: TMailAddress;
    replyTo?: string;
    subject: string;
    html: string;
    text: string;
  }) => Promise<{ messageId: string }>;
};

export type TWelcomeRole = "student" | "teacher" | "admin";

export type TWelcomeEmailInput = {
  to: string;
  fullName: string;
  role: TWelcomeRole;
  /** Chỉ Student có mã. */
  studentCode: string | null;
  /** Có link này thì mail có nút đặt mật khẩu (tài khoản do quản trị viên tạo). */
  resetLink?: string;
};

export type TWelcomeTemplateInput = {
  fullName: string;
  role: TWelcomeRole;
  studentCode: string | null;
  siteName: string;
  siteUrl: string;
  contactEmail: string;
  /** Slogan từ Site Info; hiện ở khối chào mừng và chân thư khi có. */
  slogan?: string;
  resetLink?: string;
};

export const EMAIL_TEMPLATE_VARIABLES = [
  "fullName",
  "siteName",
  "contactEmail",
  "loginUrl",
  "studentCode",
] as const;

export type TEmailTemplateVariable = (typeof EMAIL_TEMPLATE_VARIABLES)[number];

export type TEmailTemplateField = keyof TEmailTemplate;

export type TRenderedMail = { subject: string; html: string; text: string };
