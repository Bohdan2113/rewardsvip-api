import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { ChallengeStatus, ChallengeType, WalletType } from '@app/common/prisma/.generated/enums';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { ImagesValidation } from '@app/common/shared/pipes/image-file.pipe';
import { BadRequestException, Injectable } from '@nestjs/common';
import { PartialType } from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { ValidationError, validate } from 'class-validator';
import { ChallengeProfileBody } from 'src/challenges/dto/request/body/providers/internal/profile.body';
import { BaseReviewBody } from 'src/challenges/dto/request/body/review/base-review.body';
import { ChallengeResponse } from 'src/challenges/dto/response/challenge.response';
import { ChallengeResult } from 'src/challenges/types/progress.chain.type';
import { FileType } from 'src/files/files.enum';
import { FilesService } from 'src/files/files.service';
import { UserAdminResponse } from 'src/users/dto/responses/user.admin.response';
import { LocalStrategyContract } from './contract/local.contract';

@Injectable()
export class ProfileInternalStrategy implements LocalStrategyContract<ChallengeProfileBody, BaseReviewBody> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly fileService: FilesService,
  ) {}

  public readonly type: ChallengeType = ChallengeType.PROFILE;

  public async validate(dto: ChallengeProfileBody, { partial } = { partial: false }): Promise<ValidationError[]> {
    if (!partial || dto.imgUrl) {
      await ImagesValidation.validateImage(dto.imgUrl);
    }
    const payload = plainToInstance(partial ? PartialType(ChallengeProfileBody) : ChallengeProfileBody, { ...dto });
    return await validate(payload);
  }

  public async validateReview(dto: BaseReviewBody): Promise<ValidationError[]> {
    throw new BadRequestException({ code: 'CHALLENGE_LOCAL_REVIEW_NOT_SUPPORTED' });
  }

  public async createChallenge(
    dto: ChallengeProfileBody,
    user: Express.User,
    tx = this.prisma.$,
  ): Promise<ChallengeResponse> {
    const ico = await this.fileService.uploadFile(FileType.CHALLENGE, dto.imgUrl);

    return await tx.storeChallenge.create({
      data: { ...dto, storeId: user.store!.id, imgUrl: ico },
      select: ChallengeResponse.prismaSelect(),
    });
  }

  public async createAdminChallenge(dto: ChallengeProfileBody, user: Express.User): Promise<ChallengeResponse> {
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

  public async updateChallenge(challengeId: string, dto: ChallengeProfileBody): Promise<ChallengeResponse> {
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
    const challengePairs = challenges.flatMap((c) =>
      c.progress.map((uc) => ({
        challengeId: uc.id,
        userId: uc.userId,
      })),
    );

    if (challengePairs.length === 0) {
      return;
    }

    const profiles = await tx.user.findMany({
      where: { id: { in: challengePairs.map((cp) => cp.userId) } },
      select: UserAdminResponse.prismaSelect(),
    });

    const profileMap = new Map<string, UserAdminResponse>(profiles.map((p) => [p.id, p]));

    const validPairs = challengePairs.filter(({ userId }) => {
      const profile = profileMap.get(userId)!;
      return this.validateProfile(profile);
    });

    if (validPairs.length === 0) {
      return;
    }

    await tx.userChallengeProgress.updateMany({
      where: { id: { in: validPairs.map((vp) => vp.challengeId) } },
      data: { status: ChallengeStatus.CAN_REWARD },
    });

    // const progressWithStore = await tx.userChallengeProgress.findMany({
    //   where: { id: { in: validPairs.map((vp) => vp.challengeId) } },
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

  private validateProfile(profile: UserAdminResponse | null) {
    if (!profile) {
      return false;
    }
    return Boolean(profile.avatarUrl && profile.oauthTokens.length && profile.username);
  }
}
