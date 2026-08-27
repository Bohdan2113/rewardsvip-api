import { ProviderEnum } from '@app/common/prisma/.generated/client';

export type SubStreamIdentity = {
  accountId: string;
  provider: ProviderEnum;
};

export type AddSubscriptionIfStreamExist = {
  streamIdentities: SubStreamIdentity[];
  userIdentities: SubStreamIdentity[];
};
