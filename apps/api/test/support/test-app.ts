import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test, type TestingModuleBuilder } from '@nestjs/testing';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { Pool } from 'pg';
import request from 'supertest';
import { AppModule } from '../../src/app.module.js';
import { AppConfig } from '../../src/config/app-config.js';
import { configureApp } from '../../src/configure-app.js';
import { DATABASE } from '../../src/database/database.js';
import * as schema from '../../src/database/schema.js';
import { Mailer, type MailMessage } from '../../src/mail/mailer.js';
import { WeeklyEmailScheduler } from '../../src/weekly-email/weekly-email.scheduler.js';

const ORIGIN = 'http://localhost:3000';

export class FakeMailer extends Mailer {
  readonly delivers = true;
  readonly sent: MailMessage[] = [];

  send(message: MailMessage): Promise<void> {
    this.sent.push(message);
    return Promise.resolve();
  }
}

/** The whole API on an in-process Postgres, with email captured in memory. */
export class TestApp {
  private constructor(
    readonly app: NestExpressApplication,
    readonly mailer: FakeMailer,
  ) {}

  static async start(
    customize: (builder: TestingModuleBuilder) => TestingModuleBuilder = (b) =>
      b,
    env: Record<string, string> = {},
  ): Promise<TestApp> {
    const client = new PGlite();
    const db = drizzle(client, { schema });
    await migrate(db, { migrationsFolder: 'drizzle' });
    const mailer = new FakeMailer();
    const builder = Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(AppConfig)
      .useValue(
        AppConfig.fromEnv({
          NODE_ENV: 'test',
          DATABASE_URL: 'unused',
          AUTH_SECRET: 'test-secret-that-is-long-enough-123',
          APP_URL: ORIGIN,
          ...env,
        }),
      )
      .overrideProvider(Pool)
      .useValue({ end: () => client.close() })
      .overrideProvider(DATABASE)
      .useValue(db)
      .overrideProvider(Mailer)
      .useValue(mailer)
      // Tests decide when the weekly email runs, not the clock.
      .overrideProvider(WeeklyEmailScheduler)
      .useValue({});
    const module = await customize(builder).compile();
    const app = module.createNestApplication<NestExpressApplication>({
      bodyParser: false,
    });
    configureApp(app);
    await app.init();
    return new TestApp(app, mailer);
  }

  /** A browser-like client that keeps cookies. */
  client() {
    return request.agent(this.app.getHttpServer()).set('Origin', ORIGIN);
  }

  async signUp(name: string) {
    const client = this.client();
    await client
      .post('/api/auth/sign-up/email')
      .send({ name, email: `${name}@home.test`, password: 'correct-horse' })
      .expect(200);
    return client;
  }

  stop(): Promise<void> {
    return this.app.close();
  }
}
