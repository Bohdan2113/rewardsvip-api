import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { TemplateResponse } from '../../dto/response/template.response';
import { ProviderStatus, WalletType } from '@app/common/prisma/.generated/enums';
import { ChallengeTemplateWhereInput } from '@app/common/prisma/.generated/models';
import { FindTemplateCommonQuery } from 'src/challenges/dto/request/query/find-template.common.query';

@Injectable()
export class ChallengeTemplateCreatorService {
  constructor(private readonly prisma: PrismaService) {}

  public async getTemplates(creatorId: string, query: FindTemplateCommonQuery) {
    const where = {
      isDisabled: false,
      serviceType: WalletType.STREAMER,
      checkType: { in: query.checkType ?? Prisma.skip },
      type: { in: query.type ?? Prisma.skip },
      provider: {
        status: ProviderStatus.ACTIVE,
      },
    } satisfies ChallengeTemplateWhereInput;

    return await this.prisma.$.challengeTemplate.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where,
        orderBy: { createdAt: Prisma.SortOrder.desc },
        select: TemplateResponse.prismaSelect(),
      },
    );
  }

  public async getTemplate(creatorId: string, templateId: string) {
    const template = await this.prisma.$.challengeTemplate.findUnique({
      where: {
        id: templateId,
        isDisabled: false,
        serviceType: WalletType.STREAMER,
      },
      select: TemplateResponse.prismaSelect(),
    });

    if (!template) {
      throw new BadRequestException({ code: 'CHALLENGE_TEMPLATE_NOT_FOUND' });
    }

    return template;
  }
}
