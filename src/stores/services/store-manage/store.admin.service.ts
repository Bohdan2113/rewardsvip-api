import { Prisma } from '@app/common/prisma/.generated/client';
import { PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../libs/common/src';
import { UpdateStoreAdminBody } from '../../dto/store-manage/requests/body/update-store.admin.body';
import {
  FindStoresAdminQuery,
  FindStoresAdminQuerySort,
} from '../../dto/store-manage/requests/query/find-stores.admin.query';
import { StoreAdminResponse } from '../../dto/store-manage/responses/find-stores.admin.response';

@Injectable()
export class StoreAdminService {
  constructor(private readonly prisma: PrismaService) {}

  public async findOneStore(id: string) {
    const store = await this.prisma.$.store.findFirst({ where: { id } });

    if (!store) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    return store;
  }

  public async findAllStores(query: FindStoresAdminQuery): Promise<PaginatedResponseShape<StoreAdminResponse>> {
    const search: Prisma.StoreWhereInput[] = [{ slug: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } }];

    const where: Prisma.StoreFindManyArgs['where'] = {
      status: query.status ?? Prisma.skip,
      type: query.type ?? Prisma.skip,
      OR: query.search ? search : Prisma.skip,
    };

    const order: Record<FindStoresAdminQuerySort, Prisma.StoreOrderByWithRelationInput> = {
      [FindStoresAdminQuerySort.ID]: { id: query.sortOrder },
      [FindStoresAdminQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
    };

    return await this.prisma.$.store.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where,
        orderBy: order[query.sort],
        select: StoreAdminResponse.prismaSelect(),
      },
    );
  }

  public async updateStore(id: string, data: UpdateStoreAdminBody) {
    if (data.slug) {
      const isDuplicate = await this.prisma.$.store.findFirst({ where: { slug: data.slug } });

      if (isDuplicate) {
        throw new BadRequestException({ code: 'STORE_SLUG_HAS_DUPLICATE' });
      }
    }

    return await this.prisma.$.store.update({ where: { id: id }, data });
  }
}
