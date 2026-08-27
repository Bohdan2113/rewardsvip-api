import { Prisma } from '@app/common/prisma/.generated/client';
import { SortOrder } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import { CreateOfferAdminBody } from '../dto/request/body/create-offer-admin.body';
import { UpdateOfferAdminBody } from '../dto/request/body/update-offer-admin.body';
import { OfferPaginationAdminQuery } from '../dto/request/query/offer-admin.query';
import { OfferResponse } from '../dto/response/offer.response';
import { ExclusiveOffersNotificationsService } from './exclusive-offers.notifications.service';

@Injectable()
export class ExclusiveOffersAdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly exclusiveOffersNotificationsService: ExclusiveOffersNotificationsService,
  ) {}

  public async createExclusiveOffer(payload: CreateOfferAdminBody) {
    return await this.prisma.$.$transaction(async (tx) => {
      // const platform = await tx.offerPlatform.findUnique({
      //   where: { id: payload.platformId, creatorId: payload.creatorId },
      //   select: PlatformResponse.prismaSelect(),
      // });

      // if (!platform) {
      //   throw new BadRequestException({ code: 'EXCLUSIVE_OFFERS_PLATFORM_NOT_FOUND' });
      // }

      const offer = await tx.offerExclusive.create({
        select: OfferResponse.prismaSelect(),
        data: {
          title: payload.title,
          features: payload.features,
          offerType: payload.offerType,
          creatorId: payload.creatorId,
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

  public async updateExclusiveOffer(offerId: string, payload: UpdateOfferAdminBody) {
    const offer = await this.prisma.$.offerExclusive.findFirst({
      where: { id: offerId, creatorId: payload.creatorId },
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

  public async deleteExclusiveOffer(offerId: string) {
    const offer = await this.prisma.$.offerExclusive.findFirst({
      where: { id: offerId },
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

  public async getOffers(query: OfferPaginationAdminQuery) {
    return await this.prisma.$.offerExclusive.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: { creatorId: query.creatorId ?? Prisma.skip },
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
