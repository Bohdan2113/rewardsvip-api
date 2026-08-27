import { ChallengeType } from '@app/common/prisma/.generated/client';
import { ReviewProviderStrategy } from './review-provider.contract';

export interface ReviewActionStrategy extends ReviewProviderStrategy {
  type: ChallengeType;
}
