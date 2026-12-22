import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

/** The logged-in person and the household whose data they may use. */
export interface Member {
  userId: string;
  name: string;
  email: string;
  householdId: string;
}

export type AuthenticatedRequest = Request & { member?: Member };

export const CurrentMember = createParamDecorator(
  (_: unknown, context: ExecutionContext): Member => {
    const { member } = context
      .switchToHttp()
      .getRequest<AuthenticatedRequest>();
    if (!member) throw new Error('CurrentMember was used on a public route');
    return member;
  },
);
