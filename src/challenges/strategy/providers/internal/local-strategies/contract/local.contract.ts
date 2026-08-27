import { ChallengeType } from '@app/common/prisma/.generated/enums';
import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { ProviderStrategy } from 'src/challenges/strategy/contracts/provider.contract';
import { ChallengeResult } from 'src/challenges/types/progress.chain.type';

export interface LocalStrategyContract<T, R> extends Omit<
  ProviderStrategy<T, R>,
  'provider' | 'reviewSystemProgress' | 'reviewProgress' | 'validateReview'
> {
  type: ChallengeType;
  reviewSystemProgress(
    tx: PrismaTransaction,
    challenges: ChallengeResult[],
    value?: string | Decimal | number,
  ): Promise<void>;
}
