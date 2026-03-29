import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Authenticated user shape from JWT
 * Both id and userId are provided for compatibility
 */
export interface AuthenticatedUser {
  id: string;
  userId: string;
}

/**
 * Request with authenticated user
 */
interface RequestWithUser {
  user: AuthenticatedUser;
}

/**
 * Custom decorator to extract the current authenticated user from the request
 *
 * Usage:
 * @CurrentUser() user: AuthenticatedUser
 *
 * The user object is populated by the JwtAuthGuard after validating the JWT token
 */
export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<RequestWithUser>();
    return request.user;
  },
);
