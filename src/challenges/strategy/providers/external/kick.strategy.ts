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
import { ChallengeKickBody } from '../../../dto/request/body/providers/external/kick.body';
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

// time based
@Injectable()
export class ChallengeKickStrategy implements ProviderStrategy<ChallengeKickBody, BaseReviewBody> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly fileService: FilesService,
    private readonly challengeReviewStrategyRegistry: ChallengeReviewStrategyRegistry,
  ) {}

  public readonly provider: ProviderEnum = ProviderEnum.KICK;

  public async validate(dto: ChallengeKickBody, { partial } = { partial: false }): Promise<ValidationError[]> {
    if (!partial || dto.imgUrl) {
      await ImagesValidation.validateImage(dto.imgUrl);
    }
    const payload = plainToInstance(partial ? PartialType(ChallengeKickBody) : ChallengeKickBody, { ...dto });
    return await validate(payload);
  }

  public async validateReview(dto: BaseReviewBody, reviewType: CheckType): Promise<ValidationError[]> {
    const payload = plainToInstance(reviewType === CheckType.MANUAL ? ManualReviewBody : AutoReviewBody, { ...dto });
    return await validate(payload);
  }

  public async createChallenge(
    dto: ChallengeKickBody,
    user: Express.User,
    tx = this.prisma.$,
  ): Promise<ChallengeResponse> {
    const kick = user.oauthTokens.find((oauth) => oauth.provider === this.provider);

    if (!kick) {
      throw new BadRequestException({ code: 'INTEGRATION_KICK_NOT_CONNECTED' });
    }

    const ico = await this.fileService.uploadFile(FileType.CHALLENGE, dto.imgUrl);

    return await tx.storeChallenge.create({
      data: { ...dto, storeId: user.store!.id, imgUrl: ico },
      select: ChallengeResponse.prismaSelect(),
    });
  }

  public async createAdminChallenge(dto: ChallengeKickBody, user: Express.User): Promise<ChallengeResponse> {
    throw new Error('Method not implemented.');
  }

  public async updateChallenge(challengeId: string, dto: ChallengeKickBody): Promise<ChallengeResponse> {
    let newImg = null;
    const challenge = await this.prisma.$.storeChallenge.findUnique({ where: { id: challengeId } });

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
