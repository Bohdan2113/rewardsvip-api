import { describe, expect, it, vi } from 'vitest';

import { UserReference, UserRole } from '../../libs/common/src/prisma/.generated/client';
import { LoginOAuthQuery } from '../../src/auth/dto/requests/query/login-oauth.query';
import {
  OAuthStateRequest,
  applyOAuthStateFromRequest,
} from '../../src/auth/utils/apply-oauth-state-from-request.util';

const createRequest = (query: Record<string, unknown>, session: Record<string, unknown> = {}) =>
  ({ query, session }) as unknown as OAuthStateRequest<Partial<LoginOAuthQuery>>;

describe('applyOAuthStateFromRequest', () => {
  it('applies state from a signed OAuth token', async () => {
    const request = createRequest({ token: 'signed.jwt.value' });
    const jwtService = {
      verifyAsync: vi.fn().mockResolvedValue({
        source: UserRole.CREATOR,
        reference: UserReference.CREATOR_DIRECT,
        redirectUrl: 'https://rewards.vip/profile',
        userId: 'user-1',
      }),
    };

    await applyOAuthStateFromRequest(jwtService as never, request);

    expect(jwtService.verifyAsync).toHaveBeenCalledWith('signed.jwt.value');
    expect(request.session).toEqual({
      source: UserRole.CREATOR,
      reference: UserReference.CREATOR_DIRECT,
      redirectUrl: 'https://rewards.vip/profile',
      userId: 'user-1',
    });
  });

  it('ignores an invalid signed OAuth token without throwing', async () => {
    const request = createRequest({ token: 'bad-token' }, { source: UserRole.USER });
    const jwtService = {
      verifyAsync: vi.fn().mockRejectedValue(new Error('invalid signature')),
    };

    // The util swallows verification failures (verifyAsync(...).catch(() => ({}))) and
    // leaves the session untouched, rather than rejecting.
    await expect(applyOAuthStateFromRequest(jwtService as never, request)).resolves.toBeUndefined();
    expect(jwtService.verifyAsync).toHaveBeenCalledWith('bad-token');
    expect(request.session).toEqual({ source: UserRole.USER });
  });

  it('ignores legacy OAuth query params when no token is present', async () => {
    const request = createRequest({
      source: UserRole.CREATOR,
      reference: UserReference.SITE_DIRECT,
      redirectUrl: 'https://rewards.vip/callback',
    });
    const jwtService = { verifyAsync: vi.fn() };

    await applyOAuthStateFromRequest(jwtService as never, request);

    // State is only applied from a signed `token`; legacy source/reference/redirectUrl
    // query params are no longer read into the session.
    expect(jwtService.verifyAsync).not.toHaveBeenCalled();
    expect(request.session).toEqual({});
  });

  it('leaves existing session state intact on provider callbacks without OAuth state', async () => {
    const request = createRequest({ code: 'provider-code', state: 'passport-state' }, { source: UserRole.CREATOR });
    const jwtService = { verifyAsync: vi.fn() };

    await applyOAuthStateFromRequest(jwtService as never, request);

    expect(jwtService.verifyAsync).not.toHaveBeenCalled();
    expect(request.session).toEqual({ source: UserRole.CREATOR });
  });
});
