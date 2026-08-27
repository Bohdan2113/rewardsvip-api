import { Prisma } from '@app/common/prisma/.generated/client';
import { SortOrder } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import { CreateOfferBody } from '../dto/request/body/create-offer.body';
import { UpdateOfferBody } from '../dto/request/body/update-offer.body';
import { OfferPaginationQuery } from '../dto/request/query/offer.query';
import { OfferResponse } from '../dto/response/offer.response';
import { ExclusiveOffersNotificationsService } from './exclusive-offers.notifications.service';

@Injectable()
export class ExclusiveOffersCreatorService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly exclusiveOffersNotificationsService: ExclusiveOffersNotificationsService,
  ) {}

  public async createExclusiveOffer(creatorId: string, payload: CreateOfferBody) {
    return await this.prisma.$.$transaction(async (tx) => {
      // const platform = await tx.offerPlatform.findUnique({
      //   where: { id: payload.platformId },
      //   select: PlatformResponse.prismaSelect(),
      // });

      // if (!platform) {
      //   throw new BadRequestException({ code: 'EXCLUSIVE_OFFERS_PLATFORM_NOT_FOUND' });
      // }

      const offer = await tx.offerExclusive.create({
        select: OfferResponse.prismaSelect(),
        data: {
          creatorId,
          title: payload.title,
          features: payload.features,
          offerType: payload.offerType,
          howToClaim: payload.howToClaim,
          description: payload.description,
          status: payload.status ?? Prisma.skip,
          position: payload.position ?? Prisma.skip,
          promoCode: payload.promoCode ?? Prisma.skip,
          promoLink: payload.promoLink ?? Prisma.skip,
        },
      });

      await this.exclusiveOffersNotificationsService.sendOffersNewNotification(offer, tx);

      return offer;
    });
  }

  public async updateExclusiveOffer(offerId: string, userId: string, payload: UpdateOfferBody) {
    const offer = await this.prisma.$.offerExclusive.findFirst({
      where: { id: offerId, creatorId: userId },
      select: OfferResponse.prismaSelect(),
    });

    if (!offer) {
      throw new BadRequestException({ code: 'EXCLUSIVE_OFFERS_NOT_FOUND' });
    }

    return await this.prisma.$.offerExclusive.update({
      select: OfferResponse.prismaSelect(),
      where: { id: offerId },
      data: {
        title: payload.title ?? Prisma.skip,
        features: payload.features ?? Prisma.skip,
        offerType: payload.offerType ?? Prisma.skip,
        howToClaim: payload.howToClaim ?? Prisma.skip,
        description: payload.description ?? Prisma.skip,
        status: payload.status ?? Prisma.skip,
        position: payload.position ?? Prisma.skip,
        promoCode: payload.promoCode ?? Prisma.skip,
        promoLink: payload.promoLink ?? Prisma.skip,
      },
    });
  }

  public async deleteExclusiveOffer(offerId: string, userId: string) {
    const offer = await this.prisma.$.offerExclusive.findFirst({
      where: { id: offerId, creatorId: userId },
      select: OfferResponse.prismaSelect(),
    });

    if (!offer) {
      throw new BadRequestException({ code: 'EXCLUSIVE_OFFERS_NOT_FOUND' });
    }

    return await this.prisma.$.offerExclusive.delete({
      select: OfferResponse.prismaSelect(),
      where: { id: offerId },
    });
  }

  public async getOffers(creatorId: string, query: OfferPaginationQuery) {
    return await this.prisma.$.offerExclusive.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: { creatorId: creatorId, status: { in: query.statuses ?? Prisma.skip } },
        orderBy: { createdAt: SortOrder.desc },
        select: OfferResponse.prismaSelect(),
      },
    );
  }

  public async getOffer(creatorId: string, offerId: string) {
    const offer = await this.prisma.$.offerExclusive.findFirst({
      where: { id: offerId, creatorId: creatorId },
      select: OfferResponse.prismaSelect(),
    });

    if (!offer) {
      throw new BadRequestException({ code: 'EXCLUSIVE_OFFERS_NOT_FOUND' });
    }

    return offer;
  }
}
