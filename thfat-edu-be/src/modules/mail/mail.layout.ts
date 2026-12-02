/**
 * Khung HTML của email. Email client không đọc được CSS token của frontend, nên màu ở đây là hex cố
 * định lấy từ palette trong ADR 0003 (ghi chú token bên cạnh để đối chiếu khi palette đổi).
 */
const COLORS = {
  page: "#f1f4f8", // neutral-100
  card: "#ffffff",
  footer: "#f8fafd", // neutral-50
  border: "#e3e6ec", // neutral-200
  hero: "#00165b", // primary-900, bề mặt tối an toàn cho logo bản trắng
  heroText: "#ffffff",
  heroMuted: "#c5d0f0", // primary-200 trên nền hero
  accent: "#ef9800", // gold-500, ngôi sao trong logo
  primary: "#0035ba", // primary-700
  primarySoft: "#f2f7ff", // primary-50
  text: "#101723", // neutral-900
  muted: "#4b535f", // neutral-600
} as const;

const FONT = "'Segoe UI',Roboto,Arial,Helvetica,sans-serif";

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ESCAPES[char] ?? char);
}

export function buildParagraph(text: string): string {
  return `<p style="margin:0 0 18px;font-size:16px;line-height:1.75;color:${COLORS.text}">${escapeHtml(text)}</p>`;
}

export function buildGreeting(fullName: string): string {
  return `<p style="margin:0 0 18px;font-size:16px;line-height:1.75;color:${COLORS.text}">Xin chào <strong>${escapeHtml(fullName)}</strong>,</p>`;
}

type TButtonOptions = { href: string; label: string; variant: "primary" | "outline" };

export function buildButton({ href, label, variant }: TButtonOptions): string {
  const style =
    variant === "primary"
      ? `background:${COLORS.primary};color:#ffffff;border:2px solid ${COLORS.primary}`
      : `background:${COLORS.card};color:${COLORS.primary};border:2px solid ${COLORS.primary}`;

  return `<span style="display:inline-block;margin:0 12px 12px 0"><a href="${escapeHtml(href)}" style="display:inline-block;padding:14px 32px;border-radius:12px;font-size:16px;font-weight:600;text-decoration:none;${style}">${escapeHtml(label)}</a></span>`;
}

/** Khối thông tin tài khoản: nền xanh nhạt, vạch vàng bên trái, mỗi ô gồm nhãn nhỏ và giá trị. */
export function buildInfoCard(rows: ReadonlyArray<{ label: string; value: string }>): string {
  const cells = rows
    .map(
      (row) =>
        `<td style="padding:16px 24px 16px 20px"><div style="font-size:12px;letter-spacing:0.06em;text-transform:uppercase;color:${COLORS.muted}">${escapeHtml(row.label)}</div><div style="margin-top:4px;font-size:18px;font-weight:700;color:${COLORS.text}">${escapeHtml(row.value)}</div></td>`,
    )
    .join("");

  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:6px 0 28px;border-radius:10px;background:${COLORS.primarySoft};border-left:4px solid ${COLORS.accent}"><tr>${cells}</tr></table>`;
}

export function buildDivider(): string {
  return `<div style="height:1px;margin:12px 0 24px;background:${COLORS.border}"></div>`;
}

/** Chữ ký: các dòng sát nhau, dòng cuối (tên người ký) in đậm. */
export function buildSignature(lines: readonly string[]): string {
  const rows = lines.map((line, index) => {
    const isLast = index === lines.length - 1;
    const weight = isLast ? "font-weight:700;" : "";

    return `<p style="margin:0;font-size:16px;line-height:1.7;${weight}color:${COLORS.text}">${escapeHtml(line)}</p>`;
  });

  return `<div style="margin:0 0 28px">${rows.join("")}</div>`;
}

type TFooterOptions = { siteName: string; slogan: string; contactEmail: string; siteUrl: string };

function readHost(siteUrl: string): string {
  try {
    return new URL(siteUrl).host;
  } catch {
    return siteUrl;
  }
}

export function buildFooter({ siteName, slogan, contactEmail, siteUrl }: TFooterOptions): string {
  const line = (html: string): string => `<p style="margin:0 0 4px">${html}</p>`;
  const rows = [
    line(
      `<strong style="color:${COLORS.text}">${escapeHtml(siteName)}</strong>${slogan ? ` · ${escapeHtml(slogan)}` : ""}`,
    ),
    ...(contactEmail
      ? [line(`Cần hỗ trợ? Trả lời thư này hoặc liên hệ ${escapeHtml(contactEmail)}`)]
      : []),
    line(
      `<a href="${escapeHtml(siteUrl)}" style="color:${COLORS.primary};text-decoration:none">${escapeHtml(readHost(siteUrl))}</a>`,
    ),
  ];

  return rows.join("");
}

type TShellOptions = {
  siteName: string;
  logoUrl: string;
  heading: string;
  tagline: string;
  bodyHtml: string;
  footerHtml: string;
};

/** Khung ngoài: nền xám nhạt, thẻ trắng bo góc, khối chào mừng màu đậm có logo, thân thư, chân thư. */
export function buildEmailShell(options: TShellOptions): string {
  const { siteName, logoUrl, heading, tagline, bodyHtml, footerHtml } = options;
  const taglineHtml = tagline
    ? `<p style="margin:0;font-size:15px;line-height:1.6;color:${COLORS.heroMuted}">${escapeHtml(tagline)}</p>`
    : "";

  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(siteName)}</title></head><body style="margin:0;padding:0;background:${COLORS.page};font-family:${FONT}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORS.page}"><tr><td align="center" style="padding:32px 16px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:${COLORS.card};border-radius:20px;overflow:hidden;box-shadow:0 8px 30px rgba(0,22,91,0.10)"><tr><td align="center" bgcolor="${COLORS.hero}" style="background:${COLORS.hero};padding:20px 40px 36px"><img src="${escapeHtml(logoUrl)}" alt="${escapeHtml(siteName)}" width="150" height="150" style="display:block;width:150px;height:150px;border:0"><h1 style="margin:8px 0 10px;font-size:28px;line-height:1.3;font-weight:700;color:${COLORS.heroText}">${escapeHtml(heading)}</h1>${taglineHtml}</td></tr><tr><td bgcolor="${COLORS.accent}" style="height:4px;line-height:4px;font-size:0;background:${COLORS.accent}">&nbsp;</td></tr><tr><td style="padding:40px 40px 12px">${bodyHtml}</td></tr><tr><td align="center" bgcolor="${COLORS.footer}" style="padding:24px 40px 28px;background:${COLORS.footer};border-top:1px solid ${COLORS.border};font-size:12px;line-height:1.6;color:${COLORS.muted}">${footerHtml}</td></tr></table></td></tr></table></body></html>`;
}
