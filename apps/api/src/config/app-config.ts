import { z } from 'zod';

const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((value) => value || undefined);

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(['development', 'test', 'production'])
      .default('development'),
    PORT: z.coerce.number().int().default(3001),
    DATABASE_URL: z.string().min(1),
    /** Public address of the web app, used for cookies and links in emails. */
    APP_URL: z
      .url()
      .default('http://localhost:3000')
      .transform((url) => url.replace(/\/+$/, '')),
    AUTH_SECRET: z.string().min(32),
    /** Comma-separated emails that may register, or `*` for anyone. */
    SIGNUP_ALLOWED_EMAILS: optionalText,
    GEMINI_API_KEY: optionalText,
    GEMINI_MODEL: z.string().default('gemini-flash-lite-latest'),
    USDA_API_KEY: optionalText,
    SMTP_URL: optionalText,
    MAIL_FROM: z.string().default('Planner <planner@localhost>'),
  })
  .refine((env) => env.NODE_ENV !== 'production' || env.SIGNUP_ALLOWED_EMAILS, {
    path: ['SIGNUP_ALLOWED_EMAILS'],
    message: 'Required in production: list who may register, or use *',
  });

type Env = z.infer<typeof envSchema>;

/** Validated settings. Also serves as the injection token. */
export class AppConfig {
  private constructor(readonly env: Env) {}

  static fromEnv(source: Record<string, string | undefined>): AppConfig {
    const result = envSchema.safeParse(source);
    if (!result.success) {
      throw new Error(
        `Invalid configuration\n${z.prettifyError(result.error)}`,
      );
    }
    return new AppConfig(result.data);
  }

  /** Whether an email may register without an invitation. */
  allowsSignup(email: string): boolean {
    const allowed = this.env.SIGNUP_ALLOWED_EMAILS ?? '*';
    return allowed
      .split(',')
      .map((entry) => entry.trim().toLowerCase())
      .some((entry) => entry === '*' || entry === email.toLowerCase());
  }
}
