import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import { Prisma, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';
import { FindFaqsPublicQuery } from '../dto/requests/query/find-faqs.public.query';
import { FaqPublicResponse } from '../dto/responses/faq.public.response';

@Injectable()
export class FaqsPublicService {
  constructor(private readonly prisma: PrismaService) {}

  public async findMany(query: FindFaqsPublicQuery): Promise<PaginatedResponseShape<FaqPublicResponse>> {
    const search: Prisma.FaqWhereInput[] = [
      { title: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { text: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    const where: Prisma.FaqFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      type: { in: query.types ?? Prisma.skip },
      creatorId: { in: query.creatorIds ?? Prisma.skip },
      AND: [
        {
          OR: [
            { creatorId: null },
            {
              creator: {
                roles: { has: UserRole.CREATOR },
                isApproved: true,
                isDeleted: false,
                settings: { maintanceMode: false },
              },
            },
          ],
        },
      ],
    };

    return await this.prisma.$.faq.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where,
        orderBy: { order: Prisma.SortOrder.asc },
        select: FaqPublicResponse.prismaSelect(),
      },
    );
  }

  public async findOne(faqId: string): Promise<FaqPublicResponse> {
    const faq = await this.prisma.$.faq.findFirst({
      select: FaqPublicResponse.prismaSelect(),
      where: {
        id: faqId,
        OR: [
          { creatorId: null },
          {
            creator: {
              roles: { has: UserRole.CREATOR },
              isApproved: true,
              isDeleted: false,
              settings: { maintanceMode: false },
            },
          },
        ],
      },
    });

    if (!faq) {
      throw new BadRequestException({ code: 'FAQ_NOT_FOUND' });
    }

    return faq;
  }
}
