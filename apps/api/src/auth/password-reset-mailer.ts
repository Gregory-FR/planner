import { Inject, Injectable, Logger } from '@nestjs/common';
import { AppConfig } from '../config/app-config.js';
import { escapeHtml } from '../mail/escape-html.js';
import { Mailer } from '../mail/mailer.js';

@Injectable()
export class PasswordResetMailer {
  private readonly logger = new Logger(PasswordResetMailer.name);

  constructor(
    @Inject(Mailer) private readonly mailer: Mailer,
    @Inject(AppConfig) private readonly config: AppConfig,
  ) {}

  /** Without a mail server the link is only logged, which is fine in development. */
  get isAvailable(): boolean {
    return this.mailer.delivers || this.config.env.NODE_ENV !== 'production';
  }

  /**
   * Returns before the email is sent and never fails, because a slow or failed
   * reply would reveal that the account exists.
   */
  sendInBackground(email: string, token: string): void {
    const url = `${this.config.env.APP_URL}/reset-password/${token}`;
    this.mailer
      .send({
        to: email,
        subject: 'Reset your Planner password',
        text: `Choose a new password here: ${url}\n\nThe link works for one hour. If you didn't ask for this, you can ignore this email.`,
        html: `<p><a href="${escapeHtml(url)}">Choose a new password</a></p><p>The link works for one hour. If you didn't ask for this, you can ignore this email.</p>`,
      })
      .catch((error: unknown) =>
        this.logger.error('Could not send a password reset email', error),
      );
  }
}
