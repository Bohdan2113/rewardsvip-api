import { Prisma } from '@app/common/prisma/.generated/client';
import { PrismaService } from '@app/common/prisma/prisma.service';
import { PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateSupportTicketCategoryBody } from '../dto/requests/body/create-support-ticket-category.dto';
import { UpdateSupportTicketCategoryBody } from '../dto/requests/body/update-support-ticket-category.dto';
import { FindCreatorCategoriesQuery } from '../dto/requests/query/find-categories.query.dto';
import { SupportTicketCategoryAdminResponse } from '../dto/responses/support-ticket-category.admin.response';

@Injectable()
export class SupportTicketsCategoryAdminService {
  constructor(private readonly prisma: PrismaService) {}

  public async createSupportTicketCategory(
    body: CreateSupportTicketCategoryBody,
  ): Promise<SupportTicketCategoryAdminResponse> {
    const existingCategory = await this.prisma.$.supportTicketCategory.findFirst({
      where: { name: { equals: body.name, mode: 'insensitive' }, creatorId: null },
      select: { id: true },
    });

    if (existingCategory) {
      throw new BadRequestException({ code: 'SUPPORT_TICKETS_CATEGORY_ALREADY_EXISTS' });
    }

    const category = await this.prisma.$.supportTicketCategory.create({
      data: { name: body.name },
      select: SupportTicketCategoryAdminResponse.prismaSelect(),
    });

    return { ...category, ticketCount: category._count.tickets };
  }

  public async getSupportTicketCategories(
    query: FindCreatorCategoriesQuery,
  ): Promise<PaginatedResponseShape<SupportTicketCategoryAdminResponse>> {
    const search: Prisma.SupportTicketCategoryWhereInput[] = [
      { name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    const { data, total } = await this.prisma.$.supportTicketCategory.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        select: SupportTicketCategoryAdminResponse.prismaSelect(),
        where: {
          OR: query.search ? search : Prisma.skip,
          AND: {
            OR: [{ creatorId: null }, { default: { not: null } }],
            default: typeof query.isDefault === 'boolean' ? (query.isDefault ? { not: null } : null) : Prisma.skip,
          },
        },
      },
    );

    return { total, data: data.map((item) => ({ ...item, ticketCount: item._count.tickets })) };
  }

  public async getSupportTicketCategory(categoryId: string): Promise<SupportTicketCategoryAdminResponse> {
    const category = await this.prisma.$.supportTicketCategory.findFirst({
      where: { id: categoryId, creatorId: null },
      select: SupportTicketCategoryAdminResponse.prismaSelect(),
    });

    if (!category) {
      throw new BadRequestException({ code: 'SUPPORT_TICKETS_CATEGORY_NOT_FOUND' });
    }

    return { ...category, ticketCount: category._count.tickets };
  }

  public async updateSupportTicketCategory(
    categoryId: string,
    body: UpdateSupportTicketCategoryBody,
  ): Promise<SupportTicketCategoryAdminResponse> {
    const [existingCategory, category] = await Promise.all([
      this.prisma.$.supportTicketCategory.findFirst({
        select: { id: true },
        where: { name: { equals: body.name, mode: 'insensitive' }, creatorId: null, id: { not: categoryId } },
      }),
      this.prisma.$.supportTicketCategory.findFirst({
        select: { id: true },
        where: { id: categoryId, creatorId: null, default: null },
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
      select: SupportTicketCategoryAdminResponse.prismaSelect(),
    });

    return { ...updatedCategory, ticketCount: updatedCategory._count.tickets };
  }

  public async deleteSupportTicketCategory(categoryId: string): Promise<SupportTicketCategoryAdminResponse> {
    const category = await this.prisma.$.supportTicketCategory.findFirst({
      where: { id: categoryId, creatorId: null, default: null },
      select: { id: true },
    });

    if (!category) {
      throw new BadRequestException({ code: 'SUPPORT_TICKETS_CATEGORY_NOT_FOUND' });
    }

    const deletedCategory = await this.prisma.$.supportTicketCategory.delete({
      where: { id: categoryId },
      select: SupportTicketCategoryAdminResponse.prismaSelect(),
    });

    return { ...deletedCategory, ticketCount: deletedCategory._count.tickets };
  }
}
