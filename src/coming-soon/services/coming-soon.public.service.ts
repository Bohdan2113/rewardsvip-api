import { BadRequestException, Injectable } from '@nestjs/common';
import { MurLock } from 'murlock';
import { SendgridService } from 'src/sendgrid/sendgrid.service';
import { PrismaService } from '../../../libs/common/src';
import { Prisma } from '../../../libs/common/src/prisma/.generated/client';
import { ComingSoonSubscribeBody } from '../dto/requests/body/coming-soon-subscribe.dto';
import { ComingSoonEmailResponse } from '../dto/responses/coming-soon-subscribe.response.dto';

@Injectable()
export class ComingSoonPublicService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly sendgridService: SendgridService,
  ) {}

  @MurLock(5000, 'coming-soon')
  public async subscribe(body: ComingSoonSubscribeBody) {
    const email = await await this.prisma.$.comingSoon.findFirst({
      select: ComingSoonEmailResponse.prismaSelect(),
      where: { email: { equals: body.email, mode: 'insensitive' } },
    });

    if (email) {
      throw new BadRequestException({ code: 'EMAIL_ALREADY_SUBSCRIBED_TO_COMING_SOON' });
    }

    const record = await this.prisma.$.comingSoon.create({
      select: ComingSoonEmailResponse.prismaSelect(),
      data: {
        email: body.email,
        redirect: body.redirect ?? Prisma.skip,
        discord: body.discord ?? Prisma.skip,
        telegram: body.telegram ?? Prisma.skip,
      },
    });

    await this.sendgridService.sendEmail('COMING_SOON', { email: record.email, payload: {} });

    return record;
  }
}
