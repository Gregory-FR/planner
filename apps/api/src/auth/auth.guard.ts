import {
  type CanActivate,
  type ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { fromNodeHeaders } from 'better-auth/node';
import { HouseholdsService } from '../households/households.service.js';
import { AUTH, type Auth } from './auth.factory.js';
import type { AuthenticatedRequest } from './current-member.decorator.js';
import { IS_PUBLIC } from './public.decorator.js';

/** Applied to every route, so a new one is private unless marked `@Public()`. */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    @Inject(AUTH) private readonly auth: Auth,
    @Inject(HouseholdsService) private readonly households: HouseholdsService,
    @Inject(Reflector) private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const session = await this.auth.api.getSession({
      headers: fromNodeHeaders(request.headers),
    });
    if (!session) throw new UnauthorizedException('Please log in');

    const { id: userId, name, email } = session.user;
    const householdId = await this.households.ensureForUser(userId);
    request.member = { userId, name, email, householdId };
    return true;
  }
}
