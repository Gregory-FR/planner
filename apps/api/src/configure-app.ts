import { StandardSchemaValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { toNodeHandler } from 'better-auth/node';
import { AUTH, AUTH_PATH, type Auth } from './auth/auth.factory.js';

/** Setup shared by the real server and the end-to-end tests. */
export function configureApp(app: NestExpressApplication): void {
  // Better Auth reads the raw body, so it goes ahead of the JSON parser.
  app.use(AUTH_PATH, toNodeHandler(app.get<Auth>(AUTH)));
  app.useBodyParser('json');
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  app.enableShutdownHooks();
}
