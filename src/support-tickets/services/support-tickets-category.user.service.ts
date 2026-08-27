import { Prisma } from '@app/common/prisma/.generated/client';
import { PrismaService } from '@app/common/prisma/prisma.service';
import { PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Injectable } from '@nestjs/common';
import { FindCreatorCategoriesQuery } from '../dto/requests/query/find-categories.query.dto';
import { SupportTicketCategoryUserResponse } from '../dto/responses/support-ticket-category.user.response';

@Injectable()
export class SupportTicketsCategoryUserService {
  constructor(private readonly prisma: PrismaService) {}

  public async findGlobalCategories(
    query: FindCreatorCategoriesQuery,
  ): Promise<PaginatedResponseShape<SupportTicketCategoryUserResponse>> {
    const where: Prisma.SupportTicketCategoryFindManyArgs['where'] = {
      name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' },
      AND: {
        OR: [{ creatorId: null }, { default: { not: null } }],
        default: typeof query.isDefault === 'boolean' ? (query.isDefault ? { not: null } : null) : Prisma.skip,
      },
    };

    return await this.prisma.$.supportTicketCategory.findManyWithCount(
      { skip: query.skip, take: query.take },
      { where, select: SupportTicketCategoryUserResponse.prismaSelect() },
    );
  }

  public async findCreatorCategories(
    creatorId: string,
    query: FindCreatorCategoriesQuery,
  ): Promise<PaginatedResponseShape<SupportTicketCategoryUserResponse>> {
    const where: Prisma.SupportTicketCategoryFindManyArgs['where'] = {
      name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' },
      AND: {
        OR: [{ creatorId: creatorId }, { default: { not: null } }],
        default: typeof query.isDefault === 'boolean' ? (query.isDefault ? { not: null } : null) : Prisma.skip,
      },
    };

    return await this.prisma.$.supportTicketCategory.findManyWithCount(
      { skip: query.skip, take: query.take },
      { where, select: SupportTicketCategoryUserResponse.prismaSelect() },
    );
  }
}
