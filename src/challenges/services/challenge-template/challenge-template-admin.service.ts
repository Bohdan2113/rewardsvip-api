import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { TemplateResponse } from '../../dto/response/template.response';
import { UpdateTemplateGeneralRewardAdminBody } from 'src/challenges/dto/request/body/template/update-template-general.body';
import { FindTemplateCommonQuery } from 'src/challenges/dto/request/query/find-template.common.query';

@Injectable()
export class ChallengeTemplateAdminService {
  constructor(private readonly prisma: PrismaService) {}

  public async getTemplates(query: FindTemplateCommonQuery) {
    return await this.prisma.$.challengeTemplate.findManyWithCount(
      { skip: query.skip, take: query.take },

      {
        where: {
          AND: [
            { OR: [{ checkType: { in: query.checkType ?? Prisma.skip } }] },
            { OR: [{ type: { in: query.type ?? Prisma.skip } }] },
          ],
        },
        orderBy: { createdAt: Prisma.SortOrder.desc },
        select: TemplateResponse.prismaSelect(),
      },
    );
  }

  public async getTemplate(templateId: string) {
    const template = await this.prisma.$.challengeTemplate.findUnique({
      where: { id: templateId },
      select: TemplateResponse.prismaSelect(),
    });

    if (!template) {
      throw new BadRequestException({ code: 'CHALLENGE_TEMPLATE_NOT_FOUND' });
    }

    return template;
  }

  public async updateGeneralReward(templateId: string, payload: UpdateTemplateGeneralRewardAdminBody) {
    const template = await this.prisma.$.challengeTemplate.findUnique({
      where: { id: templateId },
      select: { id: true },
    });

    if (!template) {
      throw new BadRequestException({ code: 'CHALLENGE_TEMPLATE_NOT_FOUND' });
    }

    return await this.prisma.$.challengeTemplate.update({
      where: { id: template.id },
      data: {
        generalTokenReward: payload.generalTokenReward,
      },
      select: TemplateResponse.prismaSelect(),
    });
  }
}
