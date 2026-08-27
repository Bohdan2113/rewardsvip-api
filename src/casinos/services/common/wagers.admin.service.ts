import { BadRequestException, Injectable } from '@nestjs/common';
import { PushWagersAdminBody } from 'src/casinos/dto/requests/body/common/push-wagers.admin.body';
import { FindGroupedWagersAdminQuery } from 'src/casinos/dto/requests/query/find-grouped-wagers.admin.query';
import { FindWagersAdminQuery } from 'src/casinos/dto/requests/query/find-wagers.admin.query';
import { CasinoProviderCommonResponse } from 'src/casinos/dto/responses/casino-provider.common.response';
import { CasinoReferralPublicResponse } from 'src/casinos/dto/responses/casino-referral.public.response';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { Decimal } from '../../../../libs/common/src/prisma/.generated/internal/prismaNamespace';
import { PaginatedResponseShape } from '../../../../libs/common/src/shared/dto/response/paginated.response';
import { FindWagersCreatorQuerySort } from '../../dto/requests/query/find-wagers.creator.query';
import { CasinoGroupedWagerCreatorResponse } from '../../dto/responses/casino-grouped-wager.creator.response';
import { CasinoWagerCreatorResponse } from '../../dto/responses/casino-wager.creator.response';
import { CasinosWagersCommonService } from './wagers.common.service';

@Injectable()
export class CasinosWagersAdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly casinosWagersCommonService: CasinosWagersCommonService,
  ) {}

  public async findAllWagers(query: FindWagersAdminQuery): Promise<PaginatedResponseShape<CasinoWagerCreatorResponse>> {
    const search: Prisma.CasinoWagerWhereInput[] = [
      { casinoUsername: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      {
        referral: {
          subscriptionReferral: {
            subscription: { subscriber: { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
          },
        },
      },
    ];

    const where: Prisma.CasinoWagerFindManyArgs['where'] = {
      creatorId: { in: query.creatorIds ?? Prisma.skip },
      OR: query.search ? search : Prisma.skip,
      providerId: { in: query.casinos ?? Prisma.skip },
      createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
    };

    const order: Record<FindWagersCreatorQuerySort, Prisma.CasinoWagerOrderByWithRelationInput> = {
      [FindWagersCreatorQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindWagersCreatorQuerySort.UPDATED_AT]: { updatedAt: query.sortOrder },
      [FindWagersCreatorQuerySort.WAGERED]: { wagered: query.sortOrder },
      [FindWagersCreatorQuerySort.PROVIDER]: { providerId: query.sortOrder },
      [FindWagersCreatorQuerySort.CASINO_USERNAME]: { casinoUsername: query.sortOrder },
    };

    return await this.prisma.$.casinoWager.findManyWithCount(
      { skip: query.skip, take: query.take },
      { where, orderBy: order[query.sort], select: CasinoWagerCreatorResponse.prismaSelect() },
    );
  }

  public async findAllWagersGrouped(
    query: FindGroupedWagersAdminQuery,
  ): Promise<PaginatedResponseShape<CasinoGroupedWagerCreatorResponse>> {
    const search: Prisma.CasinoWagerWhereInput[] = [
      { casinoUsername: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    const where: Prisma.CasinoWagerGroupByArgs['where'] = {
      wagered: { not: 0 },
      creatorId: { in: query.creatorIds ?? Prisma.skip },
      OR: query.search ? search : Prisma.skip,
      providerId: { in: query.casinos ?? Prisma.skip },
      createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
    };

    const order: Record<FindWagersCreatorQuerySort, Prisma.CasinoWagerOrderByWithAggregationInput> = {
      [FindWagersCreatorQuerySort.CREATED_AT]: { _min: { createdAt: query.sortOrder } },
      [FindWagersCreatorQuerySort.UPDATED_AT]: { _max: { updatedAt: query.sortOrder } },
      [FindWagersCreatorQuerySort.WAGERED]: { _sum: { wagered: query.sortOrder } },
      [FindWagersCreatorQuerySort.PROVIDER]: { providerId: query.sortOrder },
      [FindWagersCreatorQuerySort.CASINO_USERNAME]: { casinoUsername: query.sortOrder },
    };

    const [total, wagers] = await Promise.all([
      this.prisma.$.casinoReferral.count({
        where: { casinoWagers: { some: where } },
      }),
      this.prisma.$.casinoWager.groupBy({
        where: where,
        skip: query.skip,
        take: query.take,
        _sum: { wagered: true },
        _min: { createdAt: true },
        _max: { updatedAt: true },
        orderBy: order[query.sort],
        by: ['providerId', 'casinoUsername'],
      }),
    ]);

    const [providers, referrals] = await Promise.all([
      this.prisma.$.casinoProvider.findMany({
        select: CasinoProviderCommonResponse.prismaSelect(),
        where: { id: { in: wagers.map((wager) => wager.providerId) } },
      }),
      this.prisma.$.casinoReferral.findMany({
        select: CasinoReferralPublicResponse.prismaSelect(),
        where: {
          providerId: { in: wagers.map((wager) => wager.providerId) },
          casinoUsername: { in: wagers.map((wager) => wager.casinoUsername) },
        },
      }),
    ]);

    const data = wagers.map<CasinoGroupedWagerCreatorResponse>((wager) => {
      return {
        createdAt: wager._min.createdAt!,
        updatedAt: wager._max.updatedAt!,

        provider: providers.find((provider) => provider.id === wager.providerId)!,
        referral: referrals.find((referral) => referral.casinoUsername === wager.casinoUsername)!,

        casinoUsername: wager.casinoUsername,
        wagered: new Decimal(wager._sum.wagered ?? 0),
      };
    });

    return { data, total };
  }

  public async pushWagers(body: PushWagersAdminBody): Promise<void> {
    const [creator, provider] = await Promise.all([
      this.prisma.$.user.findUnique({
        select: { id: true },
        where: { id: body.creatorId },
      }),
      this.prisma.$.casinoProvider.findFirst({
        select: { id: true },
        where: {
          id: body.providerId,
          isDisabled: false,
        },
      }),
    ]);

    if (!creator) {
      throw new BadRequestException({ code: 'CREATOR_NOT_FOUND' });
    }
    if (!provider) {
      throw new BadRequestException({ code: 'CASINO_PROVIDER_NOT_FOUND' });
    }

    return await this.casinosWagersCommonService.pushUserWagers(
      body.type,
      { creatorId: body.creatorId, providerId: body.providerId },
      body.wagers.map((wager) => ({ casinoUsername: wager.casinoUsername, wagered: wager.wagered })),
    );
  }
}
