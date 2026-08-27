import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { Injectable } from '@nestjs/common';
import { MetadataPublicResponse } from 'src/misc/dto/responses/metadata.public.response';
import { ConfigService, PrismaService } from '../../../libs/common/src';
import {
  ChallengeStatus,
  Prisma,
  TransactionType,
  UserRole,
  WalletType,
} from '../../../libs/common/src/prisma/.generated/client';
import { CustomDomainPublicResponse } from '../dto/responses/custom-domain.public.response';
import { ExperienceLevelPublicResponse } from '../dto/responses/experience-level.public.response';

@Injectable()
export class MiscPublicService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  public async getMetadata(): Promise<MetadataPublicResponse> {
    const [creatorsActiveCount, challengesCompletedCount, membersRewardedCount, challengesEarnsTokens] =
      await Promise.all([
        this.prisma.$.user.aggregate({
          _count: { _all: true },
          where: {
            roles: { has: UserRole.CREATOR },
            isApproved: true,
            isDeleted: false,
            settings: { maintanceMode: false },
          },
        }),
        this.prisma.$.userChallengeProgress.aggregate({
          _count: { _all: true },
          where: { status: ChallengeStatus.COMPLETED },
        }),
        this.prisma.$.userChallengeProgress.aggregate({
          _count: { _all: true },
          where: { status: ChallengeStatus.COMPLETED },
        }),
        this.prisma.$.transaction.aggregate({
          _sum: { amount: true },
          where: {
            type: TransactionType.CREDIT,
            wallet: { type: WalletType.STREAMER },
            userChallengeProgressId: { not: null },
          },
        }),
      ]);

    return {
      creatorsActiveCount: creatorsActiveCount._count._all,
      membersRewardedCount: membersRewardedCount._count._all,
      challengesCompletedCount: challengesCompletedCount._count._all,
      challengesEarnsTokens: new Decimal(challengesEarnsTokens._sum.amount ?? 0),
    };
  }

  public async getExperienceLevels(): Promise<ExperienceLevelPublicResponse[]> {
    return await this.prisma.$.experienceLevel.findMany({
      select: ExperienceLevelPublicResponse.prismaSelect(),
      orderBy: { level: Prisma.SortOrder.asc },
    });
  }

  public async getCustomDomains(): Promise<CustomDomainPublicResponse[]> {
    const users = await this.prisma.$.user.findMany({
      where: {
        customDomain: { not: null },
        roles: { has: UserRole.CREATOR },
        isApproved: true,
        isDeleted: false,
        settings: { maintanceMode: false },
      },
      select: { id: true, username: true, customDomain: true, settings: { select: { siteSlug: true } } },
    });

    return users.map<CustomDomainPublicResponse>((user) => ({
      creatorId: user.id,
      creatorSlug: user.settings!.siteSlug,
      creatorUsername: user.username,
      domain: user.customDomain!,
    }));
  }
}
