import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { OAuthState } from '../auth.interface';
import { OAuthApplyTokenPublicQuery } from '../dto/requests/query/oauth-apply-token.public.query';

export type OAuthStateRequest<Query extends OAuthApplyTokenPublicQuery = OAuthApplyTokenPublicQuery> = Request<
  Record<string, never>,
  unknown,
  Query
>;

export async function applyOAuthStateFromRequest(jwtService: JwtService, request: OAuthStateRequest): Promise<void> {
  if (typeof request.query.token === 'string') {
    const state = await jwtService.verifyAsync<OAuthState>(request.query.token).catch(() => ({}));
    Object.assign(request.session, state);
  }
}
