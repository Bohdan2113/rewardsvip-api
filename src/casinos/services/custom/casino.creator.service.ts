import { CasinoProviderProposeStatus, Prisma } from '@app/common/prisma/.generated/client';
import { PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { BadRequestException, Injectable } from '@nestjs/common';
import {
  FindCasinoProviderPublicQuery,
  FindCasinoProviderPublicQuerySort,
} from 'src/casinos/dto/requests/query/find-casino-provider.public.query';
import { CasinoProviderCommonResponse } from 'src/casinos/dto/responses/casino-provider.common.response';
import { PrismaService } from '../../../../libs/common/src';
import { CasinoProviderPublicResponse } from '../../dto/responses/casino-provider.public.response';
import { CreateProposeCasinoCreatorBody } from 'src/casinos/dto/requests/body/propose/create-propose-casino.creator.body';
import { CasinoProviderProposeResponse } from 'src/casinos/dto/responses/casino-provider-propose.response';

@Injectable()
export class CasinoProviderCreatorService {
  constructor(private readonly prisma: PrismaService) {}

  public async getCreatorCasinoProviders(user: Express.User) {
    return await this.prisma.$.casinoProvider.findMany({
      where: {
        isDisabled: false,
        casinoConnections: { some: { userId: user.id } },
      },
      select: CasinoProviderCommonResponse.prismaSelect(),
    });
  }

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

  public async proposeCasinoProvider(
    creatorId: string,
    body: CreateProposeCasinoCreatorBody,
  ): Promise<CasinoProviderProposeResponse> {
    const [existingProvider, existingPendingPropose] = await Promise.all([
      this.prisma.$.casinoProvider.findFirst({
        select: { id: true },
        where: {
          isDisabled: false,
          platformUrl: body.platformUrl ?? Prisma.skip,
          name: { contains: body.name, mode: 'insensitive' },
        },
      }),
      this.prisma.$.casinoProviderPropose.findFirst({
        select: { id: true },
        where: {
          creatorId,
          status: CasinoProviderProposeStatus.PENDING,
          platformUrl: body.platformUrl ?? Prisma.skip,
          name: { contains: body.name, mode: 'insensitive' },
        },
      }),
    ]);

    if (existingProvider) {
      throw new BadRequestException({ code: 'CASINO_PROVIDER_EXIST' });
    }

    if (existingPendingPropose) {
      throw new BadRequestException({ code: 'CASINO_PROVIDER_PROPOSE_EXIST' });
    }

    return await this.prisma.$.casinoProviderPropose.create({
      select: CasinoProviderProposeResponse.prismaSelect(),
      data: {
        name: body.name,
        type: body.type ?? Prisma.skip,
        platformUrl: body.platformUrl ?? Prisma.skip,
        creatorId,
      },
    });
  }
}
