import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { ChallengeStatus, ChallengeType } from '@app/common/prisma/.generated/enums';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { BadRequestException, Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { ValidationError, validate } from 'class-validator';
import { ManualReviewBody } from 'src/challenges/dto/request/body/review/manual-review.body';
import { StrategyProvider } from 'src/challenges/strategy/const/strategy.provider.const';
import { FileType } from 'src/files/files.enum';
import { FilesService } from 'src/files/files.service';
import { CreateChallengeBody } from '../../../../dto/request/body/create-challenge.body';
import { BaseReviewBody } from '../../../../dto/request/body/review/base-review.body';
import { ChallengeResponse } from '../../../../dto/response/challenge.response';
import {
  UserChallengeProgressResponse,
  UserChallengeSystemProgressResponse,
} from '../../../../dto/response/user-challenge-progress.response';
import { ProviderStrategy } from '../../../../strategy/contracts/provider.contract';
import { ChallengeResult } from '../../../../types/progress.chain.type';
import { ChallengeCasinoStrategyRegistry } from './casino-strategies/casino-strategy.registry';
import { CasinoStrategyContract } from './casino-strategies/contract/casino.contract';
import { WagerExternalStrategy } from './casino-strategies/wager.strategy';

@Injectable()
export class ChallengeCasinoStrategy implements ProviderStrategy<CreateChallengeBody, BaseReviewBody> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly fileService: FilesService,
    private readonly challengeCasinoStrategyRegistry: ChallengeCasinoStrategyRegistry,
    private readonly wagerExternalStrategy: WagerExternalStrategy,
  ) {
    this.challengeCasinoStrategyRegistry.register(this.wagerExternalStrategy);
  }

  public readonly provider: string = StrategyProvider.CASINO;

  public async validate(dto: CreateChallengeBody, { partial } = { partial: false }): Promise<ValidationError[]> {
    const localStrategy = await this.getCasinoStrategyByTemplate(dto.challengeTemplateId);
    return await localStrategy.validate(dto, { partial });
  }

  public async validateReview(dto: BaseReviewBody): Promise<ValidationError[]> {
    const payload = plainToInstance(ManualReviewBody, { ...dto });
    return await validate(payload);
  }

  public async createChallenge(
    dto: CreateChallengeBody,
    user: Express.User,
    tx = this.prisma.$,
  ): Promise<ChallengeResponse> {
    const localStrategy = await this.getCasinoStrategyByTemplate(dto.challengeTemplateId);
    return await localStrategy.createChallenge(dto, user, tx);
  }

  public async createAdminChallenge(dto: CreateChallengeBody, user: Express.User): Promise<ChallengeResponse> {
    const localStrategy = await this.getCasinoStrategyByTemplate(dto.challengeTemplateId);
    return await localStrategy.createAdminChallenge(dto, user);
  }

  public async updateChallenge(challengeId: string, dto: CreateChallengeBody): Promise<ChallengeResponse> {
    const localStrategy = await this.getCasinoStrategyByTemplate(dto.challengeTemplateId);
    return await localStrategy.updateChallenge(challengeId, dto);
  }

  public async reviewSystemProgress(
    tx: PrismaTransaction,
    type: ChallengeType,
    challenges: ChallengeResult[],
    value: number,
  ): Promise<void> {
    const localStrategy = this.getCasinoStrategy(type);
    await localStrategy.reviewSystemProgress(tx, challenges, value);
  }

  private async getCasinoStrategyByTemplate(
    challengeTemplateId: string,
  ): Promise<CasinoStrategyContract<unknown, unknown>> {
    const template = await this.prisma.$.challengeTemplate.findUnique({ where: { id: challengeTemplateId } });

    if (!template) {
      throw new BadRequestException({ code: 'CHALLENGE_TEMPLATE_NOT_FOUND' });
    }

    return this.getCasinoStrategy(template.type);
  }

  private getCasinoStrategy(type: ChallengeType): CasinoStrategyContract<unknown, unknown> {
    const localStrategy = this.challengeCasinoStrategyRegistry.get(type);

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
    const proofImageKey = dto.proofImageKey
      ? await this.fileService.uploadFile(FileType.PROOF, dto.proofImageKey)
      : Prisma.skip;

    return await this.prisma.$.userChallengeProgress.update({
      select: UserChallengeProgressResponse.prismaSelect(),
      where: { id: dto.challengeProgressId },
      data: {
        proofImageKey: dto.proofImageKey ? proofImageKey : null,
        proofLink: dto.proofLink ? dto.proofLink : null,
        status: ChallengeStatus.PENDING,
      },
    });
  }
}
