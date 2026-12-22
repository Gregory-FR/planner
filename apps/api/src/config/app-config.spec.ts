import { AppConfig } from './app-config.js';

const base = { DATABASE_URL: 'postgres://x', AUTH_SECRET: 'x'.repeat(32) };

describe('AppConfig', () => {
  it('names the setting that is wrong', () => {
    expect(() => AppConfig.fromEnv({ DATABASE_URL: 'postgres://x' })).toThrow(
      /AUTH_SECRET/,
    );
  });

  it('refuses to start in production without a sign-up list', () => {
    expect(() =>
      AppConfig.fromEnv({ ...base, NODE_ENV: 'production' }),
    ).toThrow(/SIGNUP_ALLOWED_EMAILS/);
  });

  it('matches allowed emails regardless of case and spacing', () => {
    const config = AppConfig.fromEnv({
      ...base,
      SIGNUP_ALLOWED_EMAILS: 'me@home.test, Wife@home.test',
    });
    expect(config.allowsSignup('wife@HOME.test')).toBe(true);
    expect(config.allowsSignup('stranger@home.test')).toBe(false);
  });

  it('treats blank optional settings as unset', () => {
    expect(
      AppConfig.fromEnv({ ...base, GEMINI_API_KEY: '' }).env.GEMINI_API_KEY,
    ).toBeUndefined();
  });
});
