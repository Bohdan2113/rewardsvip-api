import { Prisma, ProviderEnum } from '@app/common/prisma/.generated/client';
import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';

export type WorkerMetaData = {
  hashKeys: string[];
  streamId: string;
  streams: string[];
};

export type WorkerMetaDataWithOriginalStreamId = {
  originalStreamId: string;
} & WorkerMetaData;

export type ParsedWorkerStreamKey = {
  streamId: string;
  provider: ProviderEnum;
  originalKey: string;
};

export type SnapshotParsedKey = {
  streamId: string;
  userId: string;
  originalKey: string;
  expiredKey: string;
};

export type HashMapped = {
  snapshot: SnapshotParsedKey | null;
  timeWatched: string;
};

export type WalletCredit = {
  walletId: string;
  amount: Decimal;
};

export type EndMultipleStream = {
  streamId: string;
  flagKey: string;
  provider: ProviderEnum;
};

export type GetUsersChallengesProgressResult = Prisma.UserChallengeProgressGetPayload<{
  include: { storeChallenge: true };
}>;
