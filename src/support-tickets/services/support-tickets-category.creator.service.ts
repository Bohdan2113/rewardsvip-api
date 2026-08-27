import { Prisma } from '@app/common/prisma/.generated/client';
import { PrismaService } from '@app/common/prisma/prisma.service';
import { PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateSupportTicketCategoryBody } from '../dto/requests/body/create-support-ticket-category.dto';
import { UpdateSupportTicketCategoryBody } from '../dto/requests/body/update-support-ticket-category.dto';
import { FindCreatorCategoriesQuery } from '../dto/requests/query/find-categories.query.dto';
import { SupportTicketCategoryCreatorResponse } from '../dto/responses/support-ticket-category.creator.response';

@Injectable()
export class SupportTicketsCategoryCreatorService {
  constructor(private readonly prisma: PrismaService) {}

  public async createSupportTicketCategory(
    user: Express.User,
    body: CreateSupportTicketCategoryBody,
  ): Promise<SupportTicketCategoryCreatorResponse> {
    const existingCategory = await this.prisma.$.supportTicketCategory.findFirst({
      where: { name: { equals: body.name, mode: 'insensitive' }, creatorId: user.id },
      select: { id: true },
    });

    if (existingCategory) {
      throw new BadRequestException({ code: 'SUPPORT_TICKETS_CATEGORY_ALREADY_EXISTS' });
    }

    const category = await this.prisma.$.supportTicketCategory.create({
      data: {
        name: body.name,
        creatorId: user.id,
      },
      select: SupportTicketCategoryCreatorResponse.prismaSelect(),
    });

    return { ...category, ticketCount: category._count.tickets };
  }

  public async getSupportTicketCategories(
    user: Express.User,
    query: FindCreatorCategoriesQuery,
  ): Promise<PaginatedResponseShape<SupportTicketCategoryCreatorResponse>> {
    const search: Prisma.SupportTicketCategoryWhereInput[] = [
      { name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    const { data, total } = await this.prisma.$.supportTicketCategory.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        select: SupportTicketCategoryCreatorResponse.prismaSelect(),
        where: {
          OR: query.search ? search : Prisma.skip,
          AND: {
            OR: [{ creatorId: user.id }, { default: { not: null } }],
            default: typeof query.isDefault === 'boolean' ? (query.isDefault ? { not: null } : null) : Prisma.skip,
          },
        },
      },
    );

    return { total, data: data.map((item) => ({ ...item, ticketCount: item._count.tickets })) };
  }

  public async getSupportTicketCategory(
    categoryId: string,
    user: Express.User,
  ): Promise<SupportTicketCategoryCreatorResponse> {
    const category = await this.prisma.$.supportTicketCategory.findFirst({
      where: { id: categoryId, creatorId: user.id },
      select: SupportTicketCategoryCreatorResponse.prismaSelect(),
    });

    if (!category) {
      throw new BadRequestException({ code: 'SUPPORT_TICKETS_CATEGORY_NOT_FOUND' });
    }

    return { ...category, ticketCount: category._count.tickets };
  }

  public async updateSupportTicketCategory(
    categoryId: string,
    body: UpdateSupportTicketCategoryBody,
    user: Express.User,
  ): Promise<SupportTicketCategoryCreatorResponse> {
    const [existingCategory, category] = await Promise.all([
      this.prisma.$.supportTicketCategory.findFirst({
        select: { id: true },
        where: { name: { equals: body.name, mode: 'insensitive' }, creatorId: user.id, id: { not: categoryId } },
      }),
      this.prisma.$.supportTicketCategory.findFirst({
        where: { id: categoryId, creatorId: user.id, default: null },
        select: { id: true },
      }),
    ]);

    if (!category) {
      throw new BadRequestException({ code: 'SUPPORT_TICKETS_CATEGORY_NOT_FOUND' });
    }
    if (existingCategory) {
      throw new BadRequestException({ code: 'SUPPORT_TICKETS_CATEGORY_ALREADY_EXISTS' });
    }

    const updatedCategory = await this.prisma.$.supportTicketCategory.update({
      where: { id: categoryId },
      data: { name: body.name },
      select: SupportTicketCategoryCreatorResponse.prismaSelect(),
    });

    return { ...updatedCategory, ticketCount: updatedCategory._count.tickets };
  }

  public async deleteSupportTicketCategory(
    categoryId: string,
    user: Express.User,
  ): Promise<SupportTicketCategoryCreatorResponse> {
    const category = await this.prisma.$.supportTicketCategory.findFirst({
      where: { id: categoryId, creatorId: user.id, default: null },
      select: { id: true },
    });

    if (!category) {
      throw new BadRequestException({ code: 'SUPPORT_TICKETS_CATEGORY_NOT_FOUND' });
    }

    const deletedCategory = await this.prisma.$.supportTicketCategory.delete({
      where: { id: categoryId },
      select: SupportTicketCategoryCreatorResponse.prismaSelect(),
    });

    return { ...deletedCategory, ticketCount: deletedCategory._count.tickets };
  }
}
