import { Injectable } from '@nestjs/common';
import {
  FindCasinoProviderPublicQuery,
  FindCasinoProviderPublicQuerySort,
} from 'src/casinos/dto/requests/query/find-casino-provider.public.query';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { PaginatedResponseShape } from '../../../../libs/common/src/shared/dto/response/paginated.response';
import { CasinoProviderPublicResponse } from '../../dto/responses/casino-provider.public.response';

@Injectable()
export class CasinoProviderPublicService {
  constructor(private readonly prisma: PrismaService) {}

  public async getAllCasinoProviders(
    query: FindCasinoProviderPublicQuery,
  ): Promise<PaginatedResponseShape<CasinoProviderPublicResponse>> {
    const search: Prisma.CasinoProviderWhereInput[] = [
      { name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { shortCode: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    const where: Prisma.CasinoProviderWhereInput = {
      isDisabled: false,
      isIntegrated: typeof query.isIntegrated === 'boolean' ? query.isIntegrated : Prisma.skip,
      type: { in: query.types ?? Prisma.skip },
      AND: [
        { OR: query.search ? search : Prisma.skip },
        {
          casinoConnections: query.creatorIds ? { some: { userId: { in: query.creatorIds } } } : Prisma.skip,
        },
      ],
    };

    const order: Record<FindCasinoProviderPublicQuerySort, Prisma.CasinoProviderOrderByWithRelationInput> = {
      [FindCasinoProviderPublicQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindCasinoProviderPublicQuerySort.POPULARITY]: { casinoConnections: { _count: query.sortOrder } },
      [FindCasinoProviderPublicQuerySort.NAME]: { name: query.sortOrder },
    };

    return await this.prisma.$.casinoProvider.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where,
        orderBy: order[query.sort],
        select: CasinoProviderPublicResponse.prismaSelect(),
      },
    );
  }
}
