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
  resetLink?: string;
};

export type TRenderedMail = { subject: string; html: string; text: string };
