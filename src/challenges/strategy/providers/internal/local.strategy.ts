import { PrismaService } from '@app/common';
import { ChallengeType, ProviderEnum } from '@app/common/prisma/.generated/enums';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { BadRequestException, Injectable } from '@nestjs/common';
import { ValidationError } from 'class-validator';
import { CreateChallengeBody } from 'src/challenges/dto/request/body/create-challenge.body';
import { ChallengeResult } from 'src/challenges/types/progress.chain.type';
import { BaseReviewBody } from '../../../dto/request/body/review/base-review.body';
import { ChallengeResponse } from '../../../dto/response/challenge.response';
import {
  UserChallengeProgressResponse,
  UserChallengeSystemProgressResponse,
} from '../../../dto/response/user-challenge-progress.response';
import { ProviderStrategy } from '../../contracts/provider.contract';
import { LocalStrategyContract } from './local-strategies/contract/local.contract';
import { LevelInternalStrategy } from './local-strategies/level.strategy';
import { ChallengeLocalStrategyRegistry } from './local-strategies/local-strategy.registry';
import { LoginInternalStrategy } from './local-strategies/login.strategy';
import { ProfileInternalStrategy } from './local-strategies/profile.strategy';

@Injectable()
export class ChallengeLocalStrategy implements Omit<
  ProviderStrategy<CreateChallengeBody, BaseReviewBody>,
  'validateReview'
> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly loginInternalStrategy: LoginInternalStrategy,
    private readonly challengeLocalStrategyRegistry: ChallengeLocalStrategyRegistry,
    private readonly profileInternalStrategy: ProfileInternalStrategy,
    private readonly levelInternalStrategy: LevelInternalStrategy,
  ) {
    this.challengeLocalStrategyRegistry.register(this.loginInternalStrategy);
    this.challengeLocalStrategyRegistry.register(this.profileInternalStrategy);
    this.challengeLocalStrategyRegistry.register(this.levelInternalStrategy);
  }

  public readonly provider: ProviderEnum = ProviderEnum.LOCAL;

  public async validate(dto: CreateChallengeBody, { partial } = { partial: false }): Promise<ValidationError[]> {
    const localStrategy = await this.getLocalStrategyByTemplate(dto.challengeTemplateId);
    return await localStrategy.validate(dto, { partial });
  }

  public async createChallenge(
    dto: CreateChallengeBody,
    user: Express.User,
    tx = this.prisma.$,
  ): Promise<ChallengeResponse> {
    const localStrategy = await this.getLocalStrategyByTemplate(dto.challengeTemplateId);
    return await localStrategy.createChallenge(dto, user, tx);
  }

  public async createAdminChallenge(dto: CreateChallengeBody, user: Express.User): Promise<ChallengeResponse> {
    const localStrategy = await this.getLocalStrategyByTemplate(dto.challengeTemplateId);
    return await localStrategy.createAdminChallenge(dto, user);
  }

  public async updateChallenge(challengeId: string, dto: CreateChallengeBody): Promise<ChallengeResponse> {
    const localStrategy = await this.getLocalStrategyByTemplate(dto.challengeTemplateId);
    return await localStrategy.updateChallenge(challengeId, dto);
  }

  public async reviewSystemProgress(
    tx: PrismaTransaction,
    type: ChallengeType,
    challenges: ChallengeResult[],
    value: number,
  ): Promise<void> {
    const localStrategy = this.getLocalStrategy(type);
    await localStrategy.reviewSystemProgress(tx, challenges, value);
  }

  private async getLocalStrategyByTemplate(
    challengeTemplateId: string,
  ): Promise<LocalStrategyContract<unknown, unknown>> {
    const template = await this.prisma.$.challengeTemplate.findUnique({ where: { id: challengeTemplateId } });

    if (!template) {
      throw new BadRequestException({ code: 'CHALLENGE_TEMPLATE_NOT_FOUND' });
    }

    return this.getLocalStrategy(template.type);
  }

  private getLocalStrategy(type: ChallengeType): LocalStrategyContract<unknown, unknown> {
    const localStrategy = this.challengeLocalStrategyRegistry.get(type);

    if (!localStrategy) {
      throw new Error('Local strategy not implemented');
    }
    return localStrategy;
  }

  public async reviewProgress(
    user: Express.User,
    dto: BaseReviewBody,
    progress: UserChallengeSystemProgressResponse,
  ): Promise<UserChallengeProgressResponse> {
    throw new BadRequestException({ code: 'CHALLENGE_LOCAL_REVIEW_NOT_SUPPORTED' });
  }

  public async validateReview(dto: BaseReviewBody): Promise<ValidationError[]> {
    throw new BadRequestException({ code: 'CHALLENGE_LOCAL_REVIEW_NOT_SUPPORTED' });
  }
}
