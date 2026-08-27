import { Prisma } from '@app/common/prisma/.generated/client';
import { OAuthInitStatePublicBody } from './dto/requests/body/oauth-init-token.public.body';

export interface UserCreateInputExtended {
  oauthTokens?: Prisma.OAuthTokenUncheckedCreateWithoutUserInput[];
}

export interface OAuthState extends OAuthInitStatePublicBody {
  userId?: string;
}
