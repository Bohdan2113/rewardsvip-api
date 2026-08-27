import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { ChallengeStatus, ChallengeType, WalletType } from '@app/common/prisma/.generated/enums';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { ImagesValidation } from '@app/common/shared/pipes/image-file.pipe';
import { BadRequestException, Injectable } from '@nestjs/common';
import { PartialType } from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { ValidationError, validate } from 'class-validator';
import { ChallengeResult } from 'src/challenges/types/progress.chain.type';
import { FileType } from 'src/files/files.enum';
import { FilesService } from 'src/files/files.service';
import { ChallengeLevelBody } from '../../../../dto/request/body/providers/internal/level.body';
import { BaseReviewBody } from '../../../../dto/request/body/review/base-review.body';
import { ChallengeResponse } from '../../../../dto/response/challenge.response';
import { LocalStrategyContract } from './contract/local.contract';

@Injectable()
export class LevelInternalStrategy implements LocalStrategyContract<ChallengeLevelBody, BaseReviewBody> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly fileService: FilesService,
  ) {}

  public readonly type: ChallengeType = ChallengeType.LEVEL;

  public async validate(dto: ChallengeLevelBody, { partial } = { partial: false }): Promise<ValidationError[]> {
    if (!partial || dto.imgUrl) {
      await ImagesValidation.validateImage(dto.imgUrl);
    }
    const payload = plainToInstance(partial ? PartialType(ChallengeLevelBody) : ChallengeLevelBody, { ...dto });
    return await validate(payload);
  }

  public async createChallenge(
    dto: ChallengeLevelBody,
    user: Express.User,
    tx = this.prisma.$,
  ): Promise<ChallengeResponse> {
    const ico = await this.fileService.uploadFile(FileType.CHALLENGE, dto.imgUrl);

    return await tx.storeChallenge.create({
      data: { ...dto, storeId: user.store!.id, imgUrl: ico },
      select: ChallengeResponse.prismaSelect(),
    });
  }

  public async createAdminChallenge(dto: ChallengeLevelBody, user: Express.User): Promise<ChallengeResponse> {
    const generalStore = await this.prisma.$.store.findFirst({
      where: { type: WalletType.GENERAL },
      select: { id: true },
    });

    if (!generalStore) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    const ico = await this.fileService.uploadFile(FileType.CHALLENGE, dto.imgUrl);

    return await this.prisma.$.storeChallenge.create({
      data: { ...dto, storeId: generalStore.id, imgUrl: ico },
      select: ChallengeResponse.prismaSelect(),
    });
  }

  public async updateChallenge(challengeId: string, dto: ChallengeLevelBody): Promise<ChallengeResponse> {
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
    tx: PrismaTransaction,
    challenges: ChallengeResult[],
    value: number,
  ): Promise<void> {
    const updateChallengesIds = challenges
      .filter((c) => value >= c.challenge.targetLevel!)
      .flatMap((c) => c.progress.map((uc) => uc.id));

    if (updateChallengesIds.length === 0) {
      return;
    }

    await tx.userChallengeProgress.updateMany({
      where: { id: { in: updateChallengesIds } },
      data: { status: ChallengeStatus.CAN_REWARD },
    });

    // const progressWithStore = await tx.userChallengeProgress.findMany({
    //   where: { id: { in: updateChallengesIds } },
    //   select: {
    //     id: true,
    //     userId: true,
    //     storeChallenge: {
    //       select: {
    //         store: {
    //           select: {
    //             ownerId: true,
    //           },
    //         },
    //       },
    //     },
    //   },
    // });

    // await this.notificationService.send(
    //   NotificationType.CHALLENGE_CAN_REWARD,
    //   progressWithStore
    //     .filter((p) => p.storeChallenge.store.ownerId !== null)
    //     .map((p) => ({
    //       userId: p.userId,
    //       creatorId: p.storeChallenge.store.ownerId!,
    //       challengeProgressId: p.id,
    //     })),
    //   tx,
    // );
  }
}
