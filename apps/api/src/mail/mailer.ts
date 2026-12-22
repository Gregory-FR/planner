export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
}

/** Sends email. Also serves as the injection token. */
export abstract class Mailer {
  /** False when messages are only logged. */
  abstract readonly delivers: boolean;
  abstract send(message: MailMessage): Promise<void>;
}
