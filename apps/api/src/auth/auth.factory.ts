import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { APIError } from 'better-auth/api';
import type { AppConfig } from '../config/app-config.js';
import type { Database } from '../database/database.js';
import * as schema from '../database/schema.js';
import type { PasswordResetMailer } from './password-reset-mailer.js';

export const AUTH = Symbol('AUTH');
export const AUTH_PATH = '/api/auth';

export function createAuth(
  db: Database,
  { env }: AppConfig,
  mayRegister: (email: string) => Promise<boolean>,
  passwordReset: PasswordResetMailer,
) {
  return betterAuth({
    baseURL: env.APP_URL,
    basePath: AUTH_PATH,
    secret: env.AUTH_SECRET,
    trustedOrigins: [env.APP_URL],
    database: drizzleAdapter(db, { provider: 'pg', schema }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      resetPasswordTokenExpiresIn: 60 * 60,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: passwordReset.isAvailable
        ? ({ user, token }) => {
            passwordReset.sendInBackground(user.email, token);
            return Promise.resolve();
          }
        : undefined,
    },
    telemetry: { enabled: false },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            if (!(await mayRegister(user.email))) {
              throw new APIError('FORBIDDEN', {
                message: 'Ask a family member to invite this email address',
              });
            }
          },
        },
      },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
