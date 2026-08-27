import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { StoreStatus } from '@app/common/prisma/.generated/enums';
import { PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { BadRequestException, Injectable } from '@nestjs/common';
import {
  FindStoresUserQuery,
  FindStoresUserQuerySort,
} from '../../dto/store-manage/requests/query/find-stores.user.query';
import { StoreUsersResponse } from '../../dto/store-manage/responses/find-store.user.response';

@Injectable()
export class StorePublicService {
  constructor(private readonly prisma: PrismaService) {}

  public async findAllUsersStores(query: FindStoresUserQuery): Promise<PaginatedResponseShape<StoreUsersResponse>> {
    const search: Prisma.StoreWhereInput[] = [{ slug: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } }];

    const where: Prisma.StoreFindManyArgs['where'] = {
      status: { in: [StoreStatus.ACTIVE] },
      type: query.type ?? Prisma.skip,
      OR: query.search ? search : Prisma.skip,
    };

    const order: Record<FindStoresUserQuerySort, Prisma.StoreOrderByWithRelationInput> = {
      [FindStoresUserQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
    };

    return await this.prisma.$.store.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where,
        orderBy: order[query.sort],
        select: StoreUsersResponse.prismaSelect(),
      },
    );
  }

  public async findOneUsersStore(slug: string) {
    const store = await this.prisma.$.store.findFirst({
      where: { slug: slug, status: { in: [StoreStatus.ACTIVE] } },
      select: StoreUsersResponse.prismaSelect(),
    });

    if (!store) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    return store;
  }

  public async findOneStoreById(ownerId: string) {
    const store = await this.prisma.$.store.findFirst({
      where: { ownerId: ownerId, status: { in: [StoreStatus.ACTIVE] } },
      select: StoreUsersResponse.prismaSelect(),
    });

    if (!store) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    return store;
  }
}
