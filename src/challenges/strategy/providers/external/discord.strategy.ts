import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { ChallengeStatus, CheckType, ProviderEnum } from '@app/common/prisma/.generated/enums';
import { ImagesValidation } from '@app/common/shared/pipes/image-file.pipe';
import { BadRequestException, Injectable } from '@nestjs/common';
import { PartialType } from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { ValidationError, validate } from 'class-validator';
import { FileType } from 'src/files/files.enum';
import { FilesService } from 'src/files/files.service';
import { DiscordApiService } from '../../../../streams/api-provider/provider-api/discord/discord.api';
import { ChallengeDiscordBody } from '../../../dto/request/body/providers/external/discord.body';
import { AutoReviewBody } from '../../../dto/request/body/review/auto-review.body';
import { BaseReviewBody } from '../../../dto/request/body/review/base-review.body';
import { ManualReviewBody } from '../../../dto/request/body/review/manual-review.body';
import { ChallengeResponse } from '../../../dto/response/challenge.response';
import {
  UserChallengeProgressResponse,
  UserChallengeSystemProgressResponse,
} from '../../../dto/response/user-challenge-progress.response';
import { ProviderStrategy } from '../../contracts/provider.contract';
import { ChallengeReviewStrategyRegistry } from '../../review-strategy/review-strategy.registry';

// subscribe
@Injectable()
export class ChallengeDiscordStrategy implements ProviderStrategy<ChallengeDiscordBody, BaseReviewBody> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly fileService: FilesService,
    private readonly discordApiService: DiscordApiService,
    private readonly challengeReviewStrategyRegistry: ChallengeReviewStrategyRegistry,
  ) {}

  public readonly provider: ProviderEnum = ProviderEnum.DISCORD;

  public async validate(dto: ChallengeDiscordBody, { partial } = { partial: false }): Promise<ValidationError[]> {
    if (!partial || dto.imgUrl) {
      await ImagesValidation.validateImage(dto.imgUrl);
    }
    const payload = plainToInstance(partial ? PartialType(ChallengeDiscordBody) : ChallengeDiscordBody, { ...dto });
    return await validate(payload);
  }

  public async validateReview(dto: BaseReviewBody, reviewType: CheckType): Promise<ValidationError[]> {
    const payload = plainToInstance(reviewType === CheckType.MANUAL ? ManualReviewBody : AutoReviewBody, { ...dto });
    return await validate(payload);
  }

  public async createChallenge(
    dto: ChallengeDiscordBody,
    user: Express.User,
    tx = this.prisma.$,
  ): Promise<ChallengeResponse> {
    const discord = user.oauthTokens.find((oauth) => oauth.provider === this.provider);

    if (!discord) {
      throw new BadRequestException({ code: 'INTEGRATION_DISCORD_NOT_CONNECTED' });
    }

    const ico = await this.fileService.uploadFile(FileType.CHALLENGE, dto.imgUrl);

    return await tx.storeChallenge.create({
      data: { ...dto, storeId: user.store!.id, imgUrl: ico },
      select: ChallengeResponse.prismaSelect(),
    });
  }

  public async createAdminChallenge(dto: ChallengeDiscordBody, user: Express.User): Promise<ChallengeResponse> {
    throw new Error('Method not implemented.');
  }

  public async updateChallenge(challengeId: string, dto: ChallengeDiscordBody): Promise<ChallengeResponse> {
    let newImg = null;

    const challenge = await this.prisma.$.storeChallenge.findUnique({
      where: { id: challengeId },
      include: { store: { select: { ownerId: true } } },
    });

    if (!challenge) {
      throw new BadRequestException({ code: 'CHALLENGE_NOT_FOUND' });
    }

    if (dto.imgUrl) {
      const key = this.fileService.extractFileKey(challenge.imgUrl!);
      const [_, newImage] = await Promise.all([
        this.fileService.deleteFile(key),
        this.fileService.uploadFile(FileType.CHALLENGE, dto.imgUrl),
      ]);
      newImg = newImage;
    }

    return await this.prisma.$.storeChallenge.update({
      select: ChallengeResponse.prismaSelect(),
      where: { id: challengeId },
      data: { ...dto, imgUrl: newImg ?? Prisma.skip },
    });
  }

  public async reviewProgress(
    user: Express.User,
    dto: BaseReviewBody,
    progress: UserChallengeSystemProgressResponse,
  ): Promise<UserChallengeProgressResponse> {
    const reviewType = progress.storeChallenge.challengeTemplate.checkType;

    if (reviewType === CheckType.MANUAL) {
      return await this.manualReview(user, dto);
    }
    return await this.autoReview(user, progress);
  }

  private async manualReview(user: Express.User, dto: ManualReviewBody): Promise<UserChallengeProgressResponse> {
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

  private async autoReview(
    user: Express.User,
    progress: UserChallengeSystemProgressResponse,
  ): Promise<UserChallengeProgressResponse> {
    const oauth = user.oauthTokens.find((oauth) => oauth.provider === this.provider);

    if (!oauth) {
      throw new BadRequestException({
        code: 'INTEGRATION_DISCORD_NOT_CONNECTED',
      });
    }

    const reviewStrategy = this.challengeReviewStrategyRegistry.get(this.provider);
    return reviewStrategy.execute(user, progress);
  }
}
