import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import { Prisma } from '../../../libs/common/src/prisma/.generated/client';
import { PatchFaqCreatorBody } from '../dto/requests/body/patch-faq.creator.body';
import { PostFaqCreatorBody } from '../dto/requests/body/post-faq.creator.body';
import { FaqPublicResponse } from '../dto/responses/faq.public.response';

@Injectable()
export class FaqsCreatorService {
  constructor(private readonly prisma: PrismaService) {}

  public async createFaq(creatorId: string, body: PostFaqCreatorBody): Promise<FaqPublicResponse> {
    const faq = await this.prisma.$.faq.findFirst({
      where: { type: body.type, creatorId },
      select: { order: true },
      orderBy: { order: Prisma.SortOrder.desc },
    });

    return await this.prisma.$.faq.create({
      select: FaqPublicResponse.prismaSelect(),
      data: { text: body.text, title: body.title, type: body.type, creatorId, order: faq ? faq.order + 1 : 1 },
    });
  }

  public async patchFaq(creatorId: string, faqId: string, body: PatchFaqCreatorBody): Promise<FaqPublicResponse> {
    const faq = await this.prisma.$.faq.findFirst({
      where: { id: faqId, creatorId },
      select: { id: true, order: true, type: true },
    });

    if (!faq) {
      throw new BadRequestException({ code: 'FAQ_NOT_FOUND' });
    }

    return await this.prisma.$.$transaction(async (tx) => {
      if (typeof body.order === 'number' && body.order < faq.order) {
        await tx.faq.updateMany({
          where: { type: faq.type, creatorId, order: { gte: body.order, lt: faq.order } },
          data: { order: { increment: 1 } },
        });
      }
      if (typeof body.order === 'number' && body.order > faq.order) {
        await tx.faq.updateMany({
          where: { type: faq.type, creatorId, order: { lte: body.order, gt: faq.order } },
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

  public async deleteFaq(creatorId: string, faqId: string): Promise<FaqPublicResponse> {
    const faq = await this.prisma.$.faq.findFirst({
      where: { id: faqId, creatorId },
      select: { id: true, order: true, type: true },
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
        where: { type: faq.type, creatorId, order: { gte: faq.order } },
        data: { order: { decrement: 1 } },
      });

      return deletedFaq;
    });
  }
}
