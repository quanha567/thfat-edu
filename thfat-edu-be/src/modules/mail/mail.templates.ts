import type { TRenderedMail, TWelcomeRole, TWelcomeTemplateInput } from "./mail.model";

const ROLE_LABEL: Record<TWelcomeRole, string> = {
  student: "học sinh",
  teacher: "giáo viên",
  admin: "quản trị viên",
};

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ESCAPES[char] ?? char);
}

function buildButton({ href, label }: { href: string; label: string }): string {
  return `<p style="margin:24px 0"><a href="${escapeHtml(href)}" style="display:inline-block;padding:12px 24px;border-radius:8px;background:#1d3fb8;color:#ffffff;text-decoration:none;font-weight:600">${escapeHtml(label)}</a></p>`;
}

export function renderWelcomeEmail(input: TWelcomeTemplateInput): TRenderedMail {
  const { fullName, role, studentCode, siteName, siteUrl, contactEmail, resetLink } = input;
  const loginUrl = `${siteUrl}/login`;
  const roleLabel = ROLE_LABEL[role];
  const subject = `Chào mừng ${fullName} đến với ${siteName}`;

  const htmlParts = [
    `<p>Xin chào <strong>${escapeHtml(fullName)}</strong>,</p>`,
    `<p>Tài khoản ${roleLabel} của bạn tại ${escapeHtml(siteName)} đã sẵn sàng.</p>`,
  ];
  const textParts = [
    `Xin chào ${fullName},`,
    `Tài khoản ${roleLabel} của bạn tại ${siteName} đã sẵn sàng.`,
  ];

  if (studentCode) {
    htmlParts.push(
      `<p>Mã học sinh của bạn: <strong>${escapeHtml(studentCode)}</strong>. Mã này không đổi, kể cả khi bạn chuyển lớp.</p>`,
    );
    textParts.push(
      `Mã học sinh của bạn: ${studentCode}. Mã này không đổi, kể cả khi bạn chuyển lớp.`,
    );
  }

  if (resetLink) {
    htmlParts.push(
      "<p>Hãy đặt mật khẩu của riêng bạn trước khi đăng nhập lần đầu.</p>",
      buildButton({ href: resetLink, label: "Đặt mật khẩu của bạn" }),
    );
    textParts.push(`Hãy đặt mật khẩu của riêng bạn trước khi đăng nhập lần đầu: ${resetLink}`);
  }

  htmlParts.push(buildButton({ href: loginUrl, label: "Đăng nhập" }));
  textParts.push(`Đăng nhập tại: ${loginUrl}`);

  if (role === "student") {
    htmlParts.push("<p>Quản trị viên sẽ xếp bạn vào lớp học phù hợp sau.</p>");
    textParts.push("Quản trị viên sẽ xếp bạn vào lớp học phù hợp sau.");
  }

  if (contactEmail) {
    htmlParts.push(
      `<p style="color:#5b6478;font-size:13px">Cần hỗ trợ? Trả lời thư này hoặc liên hệ ${escapeHtml(contactEmail)}.</p>`,
    );
    textParts.push(`Cần hỗ trợ? Trả lời thư này hoặc liên hệ ${contactEmail}.`);
  }

  htmlParts.push(`<p>Thầy Fat · ${escapeHtml(siteName)}</p>`);
  textParts.push(`Thầy Fat · ${siteName}`);

  const html = `<!doctype html><html lang="vi"><body style="margin:0;padding:24px;background:#f5f7fb;font-family:Arial,Helvetica,sans-serif;color:#1a2238;line-height:1.6"><div style="max-width:560px;margin:0 auto;padding:32px;background:#ffffff;border-radius:12px">${htmlParts.join("")}</div></body></html>`;

  return { subject, html, text: textParts.join("\n\n") };
}
