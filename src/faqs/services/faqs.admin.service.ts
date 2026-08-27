import { BadRequestException, Injectable } from '@nestjs/common';
import { PostFaqAdminBody } from 'src/faqs/dto/requests/body/post-faq.admin.body';
import { PrismaService } from '../../../libs/common/src';
import { Prisma } from '../../../libs/common/src/prisma/.generated/client';
import { PatchFaqCreatorBody } from '../dto/requests/body/patch-faq.creator.body';
import { FaqPublicResponse } from '../dto/responses/faq.public.response';

@Injectable()
export class FaqsAdminService {
  constructor(private readonly prisma: PrismaService) {}

  public async createFaq(body: PostFaqAdminBody): Promise<FaqPublicResponse> {
    const faq = await this.prisma.$.faq.findFirst({
      select: { order: true },
      orderBy: { order: Prisma.SortOrder.desc },
      where: { type: body.type, creatorId: body.creatorId ?? Prisma.skip },
    });

    return await this.prisma.$.faq.create({
      select: FaqPublicResponse.prismaSelect(),
      data: {
        text: body.text,
        title: body.title,
        type: body.type,
        order: faq ? faq.order + 1 : 1,
        creatorId: body.creatorId ?? Prisma.skip,
      },
    });
  }

  public async patchFaq(faqId: string, body: PatchFaqCreatorBody): Promise<FaqPublicResponse> {
    const faq = await this.prisma.$.faq.findFirst({
      where: { id: faqId },
      select: { id: true, order: true, type: true, creatorId: true },
    });

    if (!faq) {
      throw new BadRequestException({ code: 'FAQ_NOT_FOUND' });
    }

    return await this.prisma.$.$transaction(async (tx) => {
      if (typeof body.order === 'number' && body.order < faq.order) {
        await tx.faq.updateMany({
          where: { type: faq.type, creatorId: faq.creatorId, order: { gte: body.order, lt: faq.order } },
          data: { order: { increment: 1 } },
        });
      }
      if (typeof body.order === 'number' && body.order > faq.order) {
        await tx.faq.updateMany({
          where: { type: faq.type, creatorId: faq.creatorId, order: { lte: body.order, gt: faq.order } },
          data: { order: { decrement: 1 } },
        });
      }

      return await tx.faq.update({
        select: FaqPublicResponse.prismaSelect(),
        where: { id: faq.id },
        data: {
          text: body.text ?? Prisma.skip,
          title: body.title ?? Prisma.skip,
          order: body.order ?? Prisma.skip,
        },
      });
    });
  }

  public async deleteFaq(faqId: string): Promise<FaqPublicResponse> {
    const faq = await this.prisma.$.faq.findFirst({
      where: { id: faqId },
      select: { id: true, order: true, type: true, creatorId: true },
    });

    if (!faq) {
      throw new BadRequestException({ code: 'FAQ_NOT_FOUND' });
    }

    return this.prisma.$.$transaction(async (tx) => {
      const deletedFaq = await tx.faq.delete({
        select: FaqPublicResponse.prismaSelect(),
        where: { id: faqId },
      });

      await tx.faq.updateMany({
        where: { type: faq.type, creatorId: faq.creatorId, order: { gte: faq.order } },
        data: { order: { decrement: 1 } },
      });

      return deletedFaq;
    });
  }
}
