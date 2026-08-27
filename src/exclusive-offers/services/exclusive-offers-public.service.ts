import { OfferStatus, Prisma, UserRole } from '@app/common/prisma/.generated/client';
import { SortOrder } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import { ClaimOfferBody } from '../dto/request/body/claim-offer.body';
import { OfferPaginationQuery } from '../dto/request/query/offer.query';
import { OfferUserResponse } from '../dto/response/offer-user.response';
import { OfferResponse } from '../dto/response/offer.response';

@Injectable()
export class ExclusiveOffersPublicService {
  constructor(private readonly prisma: PrismaService) {}

  public async getOffers(creatorSlug: string, query: OfferPaginationQuery) {
    return await this.prisma.$.offerExclusive.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: {
          creator: {
            roles: { has: UserRole.CREATOR },
            isApproved: true,
            isDeleted: false,
            settings: { siteSlug: creatorSlug, maintanceMode: false },
          },
          position: query.position ?? Prisma.skip,
          status: OfferStatus.ACTIVE,
        },
        orderBy: { createdAt: SortOrder.desc },
        select: OfferUserResponse.prismaSelect(),
      },
    );
  }

  public async claimOffer(userId: string, payload: ClaimOfferBody) {
    const offer = await this.prisma.$.offerExclusive.findFirst({
      where: {
        id: payload.offerId,
        status: OfferStatus.ACTIVE,
        creator: {
          roles: { has: UserRole.CREATOR },
          isApproved: true,
          isDeleted: false,
          settings: { maintanceMode: false },
          subscribers: { some: { subscriberId: userId } },
        },
      },
      select: OfferResponse.prismaSelect(),
    });

    if (!offer) {
      throw new BadRequestException({ code: 'EXCLUSIVE_OFFERS_NOT_FOUND' });
    }

    // TODO: Delete after release.
    // const isSubscriber = await this.prisma.$.subscription.findFirst({
    //   where: { subscriberId: userId, subscribedToId: offer.creatorId },
    // });

    // if (!isSubscriber) {
    //   throw new BadRequestException({ code: 'SUBSCRIPTION_NOT_SUBSCRIBER' });
    // }

    return offer;
  }

  public async getOffer(offerId: string) {
    const offer = await this.prisma.$.offerExclusive.findFirst({
      where: {
        id: offerId,
        status: OfferStatus.ACTIVE,
        creator: {
          roles: { has: UserRole.CREATOR },
          isApproved: true,
          isDeleted: false,
          settings: { maintanceMode: false },
        },
      },
      select: OfferUserResponse.prismaSelect(),
    });

    if (!offer) {
      throw new BadRequestException({ code: 'EXCLUSIVE_OFFERS_NOT_FOUND' });
    }

    return offer;
  }
}
