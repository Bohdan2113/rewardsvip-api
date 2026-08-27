import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { ChallengeStatus, ChallengeType, WalletType } from '@app/common/prisma/.generated/enums';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { ImagesValidation } from '@app/common/shared/pipes/image-file.pipe';
import { BadRequestException, Injectable } from '@nestjs/common';
import { PartialType } from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { ValidationError, validate } from 'class-validator';
import { ChallengeLoginBody } from 'src/challenges/dto/request/body/providers/internal/login.body';
import { BaseReviewBody } from 'src/challenges/dto/request/body/review/base-review.body';
import { ChallengeResponse } from 'src/challenges/dto/response/challenge.response';
import { ChallengeResult } from 'src/challenges/types/progress.chain.type';
import { FileType } from 'src/files/files.enum';
import { FilesService } from 'src/files/files.service';
import { LocalStrategyContract } from './contract/local.contract';

@Injectable()
export class LoginInternalStrategy implements LocalStrategyContract<ChallengeLoginBody, BaseReviewBody> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly fileService: FilesService,
  ) {}

  public readonly type: ChallengeType = ChallengeType.LOGIN;

  public async validate(dto: ChallengeLoginBody, { partial } = { partial: false }): Promise<ValidationError[]> {
    if (!partial || dto.imgUrl) {
      await ImagesValidation.validateImage(dto.imgUrl);
    }
    const payload = plainToInstance(partial ? PartialType(ChallengeLoginBody) : ChallengeLoginBody, { ...dto });
    return await validate(payload);
  }

  public async validateReview(dto: BaseReviewBody): Promise<ValidationError[]> {
    throw new BadRequestException({ code: 'CHALLENGE_LOCAL_REVIEW_NOT_SUPPORTED' });
  }

  public async createChallenge(
    dto: ChallengeLoginBody,
    user: Express.User,
    tx = this.prisma.$,
  ): Promise<ChallengeResponse> {
    const ico = await this.fileService.uploadFile(FileType.CHALLENGE, dto.imgUrl);

    return await tx.storeChallenge.create({
      data: { ...dto, storeId: user.store!.id, imgUrl: ico },
      select: ChallengeResponse.prismaSelect(),
    });
  }

  public async createAdminChallenge(dto: ChallengeLoginBody, user: Express.User): Promise<ChallengeResponse> {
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

  public async updateChallenge(challengeId: string, dto: ChallengeLoginBody): Promise<ChallengeResponse> {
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

  public async reviewSystemProgress(tx: PrismaTransaction, challenges: ChallengeResult[]): Promise<void> {
    const updateChallengesIds = challenges.flatMap((c) => c.progress.map((challenge) => challenge.id));

    await tx.userChallengeProgress.updateMany({
      where: { id: { in: updateChallengesIds } },
      data: { status: ChallengeStatus.CAN_REWARD },
    });

    // await this.notificationService.sendNotification(
    //   NotificationType.CHALLENGE_CAN_REWARD,
    //   updateChallengesIds.map((id) => ({ challengeId: id })),
    // );
  }
}
