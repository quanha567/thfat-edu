import { env } from "../../config/env";
import { createModuleLogger } from "../../config/logger";
import { getWorkerContext } from "../../runtime/worker-context";
import type { TSiteInfo } from "../settings/settings.model";
import { settingsService } from "../settings/settings.service";
import type {
  TMailAddress,
  TMailBinding,
  TMailMessage,
  TMailSender,
  TWelcomeEmailInput,
} from "./mail.model";
import { renderWelcomeEmail } from "./mail.templates";

const mailLogger = createModuleLogger("mail");

const DEFAULT_FROM: TMailAddress = { email: "no-reply@thfat-edu.vn", name: "ThFat Edu" };

export class CloudflareMailSender implements TMailSender {
  constructor(private readonly binding: TMailBinding) {}

  public async send(message: TMailMessage): Promise<void> {
    await this.binding.send({
      to: message.to,
      from: message.from,
      subject: message.subject,
      html: message.html,
      text: message.text,
      ...(message.replyTo ? { replyTo: message.replyTo } : {}),
    });
  }
}

export type TMailServiceOptions = {
  sender: TMailSender | undefined;
  getSiteInfo: () => Promise<TSiteInfo>;
  from: TMailAddress;
  siteUrl: string;
};

function readErrorCode(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null || !("code" in error)) return undefined;

  return typeof error.code === "string" ? error.code : undefined;
}

export class MailService {
  constructor(private readonly options: TMailServiceOptions) {}

  /** Không bao giờ throw: lỗi gửi mail (kể cả hết hạn mức ngày) chỉ được ghi log. */
  public async sendWelcomeEmail(input: TWelcomeEmailInput): Promise<void> {
    const { sender, getSiteInfo, from, siteUrl } = this.options;

    if (!sender) {
      mailLogger.debug({ role: input.role }, "welcome email skipped: no mail sender configured");

      return;
    }

    try {
      const siteInfo = await getSiteInfo();
      const rendered = renderWelcomeEmail({
        fullName: input.fullName,
        role: input.role,
        studentCode: input.studentCode,
        siteName: siteInfo.siteName,
        siteUrl,
        contactEmail: siteInfo.contactEmail,
        slogan: siteInfo.slogan,
        resetLink: input.resetLink,
      });

      await sender.send({
        to: input.to,
        from,
        subject: rendered.subject,
        html: rendered.html,
        text: rendered.text,
        ...(siteInfo.contactEmail ? { replyTo: siteInfo.contactEmail } : {}),
      });

      mailLogger.info({ role: input.role }, "welcome email sent");
    } catch (error) {
      mailLogger.warn(
        { err: error, code: readErrorCode(error), role: input.role },
        "welcome email failed",
      );
    }
  }
}

/**
 * Gửi Welcome Email ở nền: trên Workers dùng `waitUntil` để không chặn response; ngoài Workers
 * (không có binding) thì bỏ qua. Không bao giờ làm request gọi nó thất bại.
 */
export function queueWelcomeEmail(input: TWelcomeEmailInput): void {
  const context = getWorkerContext();
  const binding = context?.mailBinding;
  const service = new MailService({
    sender: binding ? new CloudflareMailSender(binding) : undefined,
    getSiteInfo: () => settingsService.getSiteInfo(),
    from: DEFAULT_FROM,
    siteUrl: env.FRONTEND_URL,
  });
  const task = service.sendWelcomeEmail(input);

  if (context?.waitUntil) {
    context.waitUntil(task);
  }
}
