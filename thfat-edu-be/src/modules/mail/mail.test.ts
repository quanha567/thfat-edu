import { describe, expect, it } from "bun:test";

import { DEFAULT_SITE_INFO, type TSiteInfo } from "../settings/settings.model";
import { DEFAULT_EMAIL_TEMPLATE, type TMailMessage, type TMailSender } from "./mail.model";
import { MailService } from "./mail.service";
import { renderWelcomeEmail } from "./mail.templates";

const SITE_URL = "https://thfat-edu.vn";
const RESET_LINK = "https://thfat-edu.firebaseapp.com/__/auth/action?oobCode=abc";

const siteInfo: TSiteInfo = { ...DEFAULT_SITE_INFO, contactEmail: "contact@thfat-edu.vn" };

function createRecorder(): { sender: TMailSender; sent: TMailMessage[] } {
  const sent: TMailMessage[] = [];

  return {
    sent,
    sender: {
      send: async (message) => {
        sent.push(message);
      },
    },
  };
}

function createService({
  sender,
  info = siteInfo,
}: {
  sender: TMailSender | undefined;
  info?: TSiteInfo;
}): MailService {
  return new MailService({
    sender,
    getSiteInfo: async () => info,
    from: { email: "no-reply@thfat-edu.vn", name: "ThFat Edu" },
    siteUrl: SITE_URL,
  });
}

describe("renderWelcomeEmail", () => {
  it("shows the Student Code and the study link for a student", () => {
    const { subject, html, text } = renderWelcomeEmail({
      fullName: "Nguyễn Văn A",
      role: "student",
      studentCode: "VSAT-2025-0042",
      siteName: "ThFat Edu",
      siteUrl: SITE_URL,
      contactEmail: "contact@thfat-edu.vn",
    });

    expect(subject).toContain("ThFat Edu");
    expect(html).toContain("VSAT-2025-0042");
    expect(text).toContain("VSAT-2025-0042");
    expect(html).toContain(`${SITE_URL}/login`);
    expect(html).toContain("contact@thfat-edu.vn");
  });

  it("omits the Student Code for a teacher", () => {
    const { html } = renderWelcomeEmail({
      fullName: "Cô B",
      role: "teacher",
      studentCode: null,
      siteName: "ThFat Edu",
      siteUrl: SITE_URL,
      contactEmail: "",
    });

    expect(html).not.toContain("VSAT");
    expect(html).not.toContain("Mã học sinh");
  });

  it("adds a set-password button only when a reset link is given", () => {
    const base = {
      fullName: "A",
      role: "student" as const,
      studentCode: "VSAT-2025-0001",
      siteName: "ThFat Edu",
      siteUrl: SITE_URL,
      contactEmail: "",
    };

    expect(renderWelcomeEmail(base).html).not.toContain("oobCode");
    expect(renderWelcomeEmail({ ...base, resetLink: RESET_LINK }).html).toContain("oobCode=abc");
    expect(renderWelcomeEmail({ ...base, resetLink: RESET_LINK }).text).toContain(RESET_LINK);
  });

  it("escapes HTML in the user's name", () => {
    const { html } = renderWelcomeEmail({
      fullName: `<script>alert("x")</script>`,
      role: "student",
      studentCode: null,
      siteName: "ThFat Edu",
      siteUrl: SITE_URL,
      contactEmail: "",
    });

    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });

  it("never mentions a password value", () => {
    const { html, text } = renderWelcomeEmail({
      fullName: "A",
      role: "student",
      studentCode: "VSAT-2025-0001",
      siteName: "ThFat Edu",
      siteUrl: SITE_URL,
      contactEmail: "",
      resetLink: RESET_LINK,
    });

    expect(html.toLowerCase()).not.toContain("mật khẩu tạm");
    expect(text.toLowerCase()).not.toContain("mật khẩu tạm");
  });
});

describe("Welcome Email copy", () => {
  const base = {
    fullName: "Nguyễn Văn A",
    role: "student" as const,
    studentCode: "VSAT-2025-0042",
    siteName: "ThFat Edu",
    siteUrl: SITE_URL,
    contactEmail: "",
  };

  it("renders the default copy with the recipient's details filled in", () => {
    const { subject, text } = renderWelcomeEmail(base);

    expect(subject).toBe("Chào mừng Nguyễn Văn A đến với ThFat Edu");
    expect(text).toContain("Rất vui được đón bạn vào ThFat Edu.");
    expect(text).toContain("Thân mến,\nThầy Fat");
    expect(text).not.toContain("{{");
  });

  it("uses the teacher and admin notes for those roles", () => {
    const teacher = renderWelcomeEmail({ ...base, role: "teacher", studentCode: null });
    const admin = renderWelcomeEmail({ ...base, role: "admin", studentCode: null });

    expect(teacher.text).toContain(
      DEFAULT_EMAIL_TEMPLATE.teacherNote.replace("{{siteName}}", "ThFat Edu"),
    );
    expect(admin.text).toContain(DEFAULT_EMAIL_TEMPLATE.adminNote);
  });

  it("escapes HTML coming from values", () => {
    const { html } = renderWelcomeEmail({ ...base, fullName: "<b>A</b>" });

    expect(html).not.toContain("<b>A</b>");
    expect(html).toContain("&lt;b&gt;A&lt;/b&gt;");
  });
});

describe("MailService.sendWelcomeEmail", () => {
  const input = {
    to: "a@example.com",
    fullName: "A",
    role: "student" as const,
    studentCode: "VSAT-2025-0001",
  };

  it("sends from the configured sender with Reply-To from Site Info", async () => {
    const { sender, sent } = createRecorder();

    await createService({ sender }).sendWelcomeEmail(input);

    expect(sent).toHaveLength(1);
    expect(sent[0]?.to).toBe("a@example.com");
    expect(sent[0]?.from).toEqual({ email: "no-reply@thfat-edu.vn", name: "ThFat Edu" });
    expect(sent[0]?.replyTo).toBe("contact@thfat-edu.vn");
  });

  it("leaves Reply-To empty when Site Info has no contact email", async () => {
    const { sender, sent } = createRecorder();

    await createService({
      sender,
      info: { ...siteInfo, contactEmail: "" },
    }).sendWelcomeEmail(input);

    expect(sent[0]?.replyTo).toBeUndefined();
  });

  it("does nothing when no sender is available", async () => {
    await expect(createService({ sender: undefined }).sendWelcomeEmail(input)).resolves.toBe(
      undefined,
    );
  });

  it("swallows send errors such as the daily quota", async () => {
    const failing: TMailSender = {
      send: async () => {
        throw Object.assign(new Error("quota"), { code: "E_DAILY_LIMIT_EXCEEDED" });
      },
    };

    await expect(createService({ sender: failing }).sendWelcomeEmail(input)).resolves.toBe(
      undefined,
    );
  });

  it("swallows errors from loading Site Info", async () => {
    const { sender, sent } = createRecorder();
    const service = new MailService({
      sender,
      getSiteInfo: async () => {
        throw new Error("db down");
      },
      from: { email: "no-reply@thfat-edu.vn", name: "ThFat Edu" },
      siteUrl: SITE_URL,
    });

    await expect(service.sendWelcomeEmail(input)).resolves.toBe(undefined);
    expect(sent).toHaveLength(0);
  });
});
