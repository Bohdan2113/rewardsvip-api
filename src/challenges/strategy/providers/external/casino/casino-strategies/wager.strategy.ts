import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { ChallengeStatus, ChallengeType, WalletType } from '@app/common/prisma/.generated/enums';
import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { ImagesValidation } from '@app/common/shared/pipes/image-file.pipe';
import { BadRequestException, Injectable } from '@nestjs/common';
import { PartialType } from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { ValidationError, validate } from 'class-validator';
import { ChallengeResult } from 'src/challenges/types/progress.chain.type';
import { FileType } from 'src/files/files.enum';
import { FilesService } from 'src/files/files.service';
import { ChallengeWagerBody } from '../../../../../dto/request/body/providers/external/wager.body';
import { BaseReviewBody } from '../../../../../dto/request/body/review/base-review.body';
import { ChallengeResponse } from '../../../../../dto/response/challenge.response';
import { ChallengesNotificationsService } from '../../../../../services/challenges.notifications.service';
import { CasinoStrategyContract } from './contract/casino.contract';

@Injectable()
export class WagerExternalStrategy implements CasinoStrategyContract<ChallengeWagerBody, BaseReviewBody> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly challengesNotificationsService: ChallengesNotificationsService,
    private readonly fileService: FilesService,
  ) {}

  public readonly type: ChallengeType = ChallengeType.WAGER;

  public async validate(dto: ChallengeWagerBody, { partial } = { partial: false }): Promise<ValidationError[]> {
    if (!partial || dto.imgUrl) {
      await ImagesValidation.validateImage(dto.imgUrl);
    }
    const payload = plainToInstance(partial ? PartialType(ChallengeWagerBody) : ChallengeWagerBody, { ...dto });
    return await validate(payload);
  }

  public async createChallenge(
    dto: ChallengeWagerBody,
    user: Express.User,
    tx = this.prisma.$,
  ): Promise<ChallengeResponse> {
    const wagerIco = await this.fileService.uploadFile(FileType.CHALLENGE, dto.imgUrl);

    return await tx.storeChallenge.create({
      data: { ...dto, storeId: user.store!.id, imgUrl: wagerIco },
      select: ChallengeResponse.prismaSelect(),
    });
  }

  public async createAdminChallenge(dto: ChallengeWagerBody, user: Express.User): Promise<ChallengeResponse> {
    const generalStore = await this.prisma.$.store.findFirst({
      where: { type: WalletType.GENERAL },
      select: { id: true },
    });

    if (!generalStore) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    const wagerIco = await this.fileService.uploadFile(FileType.CHALLENGE, dto.imgUrl);

    return await this.prisma.$.storeChallenge.create({
      data: { ...dto, storeId: generalStore.id, imgUrl: wagerIco },
      select: ChallengeResponse.prismaSelect(),
    });
  }

  public async updateChallenge(challengeId: string, dto: ChallengeWagerBody): Promise<ChallengeResponse> {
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

  public async reviewSystemProgress(
    tx: PrismaTransaction = this.prisma.$,
    challenges: ChallengeResult[],
    value: string,
  ): Promise<void> {
    const delta = new Decimal(value);
    const challengesIds: string[] = [];

    for (const {
      challenge: { targetAmount },
      progress,
    } of challenges) {
      const target = new Decimal(targetAmount).toDecimalPlaces(2);

      for (const uc of progress) {
        const newAmount = new Decimal(uc.progressAmount).plus(delta).toFixed(2);

        const isComplete = new Decimal(newAmount).gte(target);

        if (isComplete) challengesIds.push(uc.id);

        await tx.userChallengeProgress.update({
          select: { id: true },
          where: { id: uc.id },
          data: {
            progressAmount: { increment: delta },
            status: isComplete ? ChallengeStatus.CAN_REWARD : uc.status,
          },
        });
      }
    }

    if (challengesIds.length) {
      await this.challengesNotificationsService.sendChallengeCanRewardNotifications(challengesIds, tx);
    }
  }
}
