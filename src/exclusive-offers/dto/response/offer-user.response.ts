import { ApiProperty, OmitType } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { OfferCreatorUserResponse } from './offer-creator.user.response';
import { OfferResponse } from './offer.response';

export class OfferUserResponse extends OmitType(OfferResponse, ['promoCode', 'promoLink'] as const) {
  @ApiProperty()
  @Type(() => OfferCreatorUserResponse)
  @Expose()
  public readonly creator!: OfferCreatorUserResponse;

  static prismaSelect() {
    return {
      id: true,
      offerType: true,
      title: true,
      description: true,
      features: true,
      howToClaim: true,
      status: true,
      position: true,
      // platform: { select: PlatformResponse.prismaSelect() },
      creator: { select: OfferCreatorUserResponse.prismaSelect() },
      creatorId: true,
      createdAt: true,
      updatedAt: true,
    } satisfies Prisma.OfferExclusiveSelect;
  }
}
