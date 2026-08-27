import { ChallengeType, CheckType, ProviderEnum } from '@app/common/prisma/.generated/enums';
import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { ValidationError } from 'class-validator';
import { ChallengeResult } from 'src/challenges/types/progress.chain.type';
import { ChallengeResponse } from '../../dto/response/challenge.response';
import {
  UserChallengeProgressResponse,
  UserChallengeSystemProgressResponse,
} from '../../dto/response/user-challenge-progress.response';

export interface ProviderStrategy<T, R> {
  validate(dto: T, options?: { partial: boolean }): Promise<ValidationError[]>;
  validateReview(dto: R, reviewType?: CheckType): Promise<ValidationError[]>;
  createChallenge(dto: T, user: Express.User, tx?: PrismaTransaction): Promise<ChallengeResponse>;
  createAdminChallenge(dto: T, user: Express.User): Promise<ChallengeResponse>;
  updateChallenge(challengeId: string, dto: T): Promise<ChallengeResponse>;
  reviewProgress(
    user: Express.User,
    dto: R,
    progress: UserChallengeSystemProgressResponse,
  ): Promise<UserChallengeProgressResponse>;
  reviewSystemProgress?(
    tx: PrismaTransaction,
    type: ChallengeType,
    challenges: ChallengeResult[],
    value?: string | Decimal | number,
  ): Promise<void>;
  provider: ProviderEnum | string;
}
