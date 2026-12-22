import { Logger } from '@nestjs/common';
import { Mailer, type MailMessage } from './mailer.js';

/** Used when no mail server is configured. */
export class LogMailer extends Mailer {
  readonly delivers = false;
  private readonly logger = new Logger(LogMailer.name);

  send(message: MailMessage): Promise<void> {
    this.logger.warn(
      `SMTP_URL is not set, so this was not sent.\nTo: ${message.to}\nSubject: ${message.subject}\n\n${message.text}`,
    );
    return Promise.resolve();
  }
}
