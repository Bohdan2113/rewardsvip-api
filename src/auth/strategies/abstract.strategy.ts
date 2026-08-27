import { OAuthToken } from '../../../libs/common/src/prisma/.generated/client';

export type OAuthPrismaPayload = Pick<OAuthToken, 'accessToken' | 'refreshToken' | 'accountId' | 'provider'>;

export type OAuthProfile<Profile> = Profile & {
  oauth: Pick<OAuthToken, 'accessToken' | 'refreshToken' | 'accountId' | 'accountSlug' | 'provider' | 'isVerified'> &
    Partial<Pick<OAuthToken, 'broadcasterType' | 'isChannelVerified' | 'isChannelAffiliate'>>;
};

export abstract class OAuthStrategy<Profile> {
  public abstract formatProfile(profile: Profile, accessToken: string, refreshToken: string): OAuthProfile<Profile>;
}
