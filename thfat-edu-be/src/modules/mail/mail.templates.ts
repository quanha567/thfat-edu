import {
  buildButton,
  buildDivider,
  buildEmailShell,
  buildFooter,
  buildGreeting,
  buildInfoCard,
  buildParagraph,
  buildSignature,
} from "./mail.layout";
import {
  DEFAULT_EMAIL_TEMPLATE,
  EMAIL_TEMPLATE_VARIABLES,
  type TEmailTemplateField,
  type TEmailTemplateVariable,
  type TRenderedMail,
  type TWelcomeRole,
  type TWelcomeTemplateInput,
} from "./mail.model";

const ROLE_LABEL: Record<TWelcomeRole, string> = {
  student: "Học sinh",
  teacher: "Giáo viên",
  admin: "Quản trị viên",
};

const ROLE_NOTE_FIELD: Record<TWelcomeRole, TEmailTemplateField> = {
  student: "studentNote",
  teacher: "teacherNote",
  admin: "adminNote",
};

const PLACEHOLDER_PATTERN = /\{\{\s*(\w+)\s*\}\}/g;

function isKnownVariable(name: string): name is TEmailTemplateVariable {
  return EMAIL_TEMPLATE_VARIABLES.some((variable) => variable === name);
}

function fillPlaceholders(options: {
  text: string;
  variables: Record<TEmailTemplateVariable, string>;
}): string {
  const { text, variables } = options;

  return text.replace(PLACEHOLDER_PATTERN, (_match, name: string) =>
    isKnownVariable(name) ? variables[name] : "",
  );
}

function splitParagraphs(text: string): string[] {
  return text
    .split(/\r?\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export function renderWelcomeEmail(input: TWelcomeTemplateInput): TRenderedMail {
  const { fullName, role, studentCode, siteName, siteUrl, contactEmail, resetLink } = input;
  const slogan = input.slogan ?? "";
  const template = DEFAULT_EMAIL_TEMPLATE;
  const loginUrl = `${siteUrl}/login`;
  const variables: Record<TEmailTemplateVariable, string> = {
    fullName,
    siteName,
    contactEmail,
    loginUrl,
    studentCode: studentCode ?? "",
  };
  const fill = (field: TEmailTemplateField): string =>
    fillPlaceholders({ text: template[field], variables });
  const subject = fill("subject").replace(/\s+/g, " ").trim();
  const welcomeLine = `Chào mừng bạn đến với ${siteName}`;
  const greeting = `Xin chào ${fullName},`;
  const intro = splitParagraphs(fill(ROLE_NOTE_FIELD[role]));
  const signature = splitParagraphs(fill("signature"));
  const accountRows = [{ label: "Vai trò", value: ROLE_LABEL[role] }];

  if (studentCode) accountRows.push({ label: "Mã học sinh", value: studentCode });

  const passwordHint = "Bạn hãy đặt mật khẩu riêng trước khi đăng nhập lần đầu.";
  const buttons = resetLink
    ? [
        buildButton({ href: resetLink, label: "Đặt mật khẩu", variant: "primary" }),
        buildButton({ href: loginUrl, label: "Đăng nhập", variant: "outline" }),
      ]
    : [buildButton({ href: loginUrl, label: "Đăng nhập", variant: "primary" })];

  const bodyHtml = [
    buildGreeting(fullName),
    ...intro.map(buildParagraph),
    buildInfoCard(accountRows),
    ...(resetLink ? [buildParagraph(passwordHint)] : []),
    buttons.join(""),
    buildDivider(),
    buildSignature(signature),
  ].join("");

  const html = buildEmailShell({
    siteName,
    logoUrl: `${siteUrl}/brand/logo-white.png`,
    heading: welcomeLine,
    tagline: slogan,
    bodyHtml,
    footerHtml: buildFooter({ siteName, slogan, contactEmail, siteUrl }),
  });
  const textFooter = [
    slogan ? `${siteName} · ${slogan}` : siteName,
    ...(contactEmail ? [`Cần hỗ trợ? Trả lời thư này hoặc liên hệ ${contactEmail}`] : []),
    siteUrl,
  ];
  const textParts = [
    welcomeLine,
    greeting,
    ...intro,
    accountRows.map((row) => `${row.label}: ${row.value}`).join("\n"),
    ...(resetLink ? [`${passwordHint} ${resetLink}`] : []),
    `Đăng nhập tại: ${loginUrl}`,
    signature.join("\n"),
    textFooter.join("\n"),
  ];

  return { subject, html, text: textParts.join("\n\n") };
}
