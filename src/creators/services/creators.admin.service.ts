import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import { Prisma, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';
import { PatchCreatorAdminBody } from '../dto/requests/body/patch-creator.admin.body';
import { FindCreatorsAdminQuery, FindCreatorsAdminQuerySort } from '../dto/requests/query/find-creators.admin.query';

import { CloudflareService } from 'src/cloudflare/cloudflare.service';
import { CreatorStatisticCreatorResponse } from '../dto/responses/creator-statistic.creator.response';
import { CreatorAdminResponse } from '../dto/responses/creator.admin.response';

@Injectable()
export class CreatorsAdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudflareService: CloudflareService,
  ) {}

  public async findAllCreators(query: FindCreatorsAdminQuery): Promise<PaginatedResponseShape<CreatorAdminResponse>> {
    const search: Prisma.UserWhereInput[] = [
      { email: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { settings: { siteTitle: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
    ];

    const where: Prisma.UserFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      username: { not: 'System' },
      roles: { has: UserRole.CREATOR },
      isApproved: query.isApproved ?? Prisma.skip,
      isDeleted: query.isDeleted ?? Prisma.skip,
      isFaux: query.isFaux ?? Prisma.skip,
      settings: { maintanceMode: query.maintanceMode ?? Prisma.skip },
      liveStreamSettings: { categories: query.categories ? { hasSome: query.categories } : Prisma.skip },
      oauthTokens: query.providers ? { some: { provider: { in: query.providers } } } : Prisma.skip,

      AND: [
        {
          casinoConnections:
            query.casinos || query.casinosIds
              ? {
                  some: {
                    provider: {
                      id: { in: query.casinosIds ?? Prisma.skip },
                      default: { in: query.casinos ?? Prisma.skip },
                    },
                  },
                }
              : Prisma.skip,
        },
        {
          casinoConnections:
            typeof query.hasCasinoConnections === 'boolean'
              ? {
                  some: query.hasCasinoConnections ? {} : Prisma.skip,
                  none: !query.hasCasinoConnections ? {} : Prisma.skip,
                }
              : Prisma.skip,
        },
      ],
    };

    const order: Record<FindCreatorsAdminQuerySort, Prisma.UserOrderByWithRelationInput> = {
      [FindCreatorsAdminQuerySort.ID]: { id: query.sortOrder },
      [FindCreatorsAdminQuerySort.EMAIL]: { email: query.sortOrder },
      [FindCreatorsAdminQuerySort.USERNAME]: { username: query.sortOrder },
      [FindCreatorsAdminQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindCreatorsAdminQuerySort.UPDATED_AT]: { updatedAt: query.sortOrder },
      [FindCreatorsAdminQuerySort.TOKENS_EARNS]: { creatorStatistic: { earnsMonthlyTotal: query.sortOrder } },
      [FindCreatorsAdminQuerySort.SUBSCRIPTIONS]: { creatorStatistic: { subscriptionsMonthlyCount: query.sortOrder } },
      [FindCreatorsAdminQuerySort.CASINOS_WAGERS]: { creatorStatistic: { wagersMonthlyTotal: query.sortOrder } },
    };

    return await this.prisma.$.user.findManyWithCount(
      { skip: (query.page - 1) * query.take, take: query.take },
      {
        select: CreatorAdminResponse.prismaSelect(),
        orderBy: order[query.sort],
        where,
      },
    );
  }

  public async findOneCreator(creatorId: string): Promise<CreatorAdminResponse> {
    const creator = await this.prisma.$.user.findUnique({
      select: CreatorAdminResponse.prismaSelect(),
      where: { id: creatorId, roles: { has: UserRole.CREATOR } },
    });

    if (!creator) {
      throw new BadRequestException({ code: 'CREATOR_NOT_FOUND' });
    }

    return creator;
  }

  public async findCreatorStatistic(creatorId: string): Promise<CreatorStatisticCreatorResponse> {
    const statistic = await this.prisma.$.creatorStatistic.findFirst({
      select: CreatorStatisticCreatorResponse.prismaSelect(),
      where: { creatorId },
    });

    if (!statistic) {
      throw new BadRequestException({ code: 'CREATOR_NOT_FOUND' });
    }

    return statistic;
  }

  public async updateCreator(creatorId: string, body: PatchCreatorAdminBody): Promise<CreatorAdminResponse> {
    const creator = await this.prisma.$.user.findUnique({
      where: { id: creatorId, roles: { has: UserRole.CREATOR } },
      select: { id: true, customDomain: true, customDomainCFID: true },
    });

    if (!creator) {
      throw new BadRequestException({ code: 'USER_NOT_FOUND' });
    }

    if (typeof body.email === 'string') {
      const exists = await this.prisma.$.user.findFirst({
        select: { id: true },
        where: { id: { not: creator.id }, email: { equals: body.email, mode: 'insensitive' } },
      });

      if (exists) {
        throw new BadRequestException({ code: 'USER_EXISTS', message: 'Email already exists' });
      }
    }

    if (typeof body.username === 'string') {
      const exists = await this.prisma.$.user.findFirst({
        select: { id: true },
        where: { id: { not: creator.id }, username: { equals: body.username, mode: 'insensitive' } },
      });

      if (exists) {
        throw new BadRequestException({ code: 'CREATOR_SLUG_ALREADY_EXISTS', message: 'Username already exists' });
      }
    }

    if (typeof body.customDomain === 'string') {
      const exists = await this.prisma.$.user.findFirst({
        select: { id: true },
        where: { id: { not: creator.id }, customDomain: { equals: body.customDomain, mode: 'insensitive' } },
      });

      if (exists) {
        throw new BadRequestException({ code: 'CREATOR_CUSTOM_DOMAIN_EXISTS', message: 'Domain already exists' });
      }
    }

    return await this.prisma.$.$transaction(async (tx) => {
      const updated = await tx.user.update({
        select: CreatorAdminResponse.prismaSelect(),
        where: { id: creator.id },
        data: {
          email: body.email ?? Prisma.skip,
          username: body.username ?? Prisma.skip,
          isDeleted: body.isDeleted ?? Prisma.skip,
          isApproved: body.isApproved ?? Prisma.skip,
          isKickPartner: body.isKickPartner ?? Prisma.skip,
          isTwitchPartner: body.isTwitchPartner ?? Prisma.skip,
          isCasinoPartner: body.isCasinoPartner ?? Prisma.skip,
        },
      });

      if (typeof body.customDomain !== 'undefined' && typeof creator.customDomain === 'string') {
        await this.cloudflareService.deleteHostname(creator.id, tx);
      }
      if (typeof body.customDomain === 'string') {
        await this.cloudflareService.createHostname(creator.id, body.customDomain, tx);
      }

      return updated;
    });
  }
}
