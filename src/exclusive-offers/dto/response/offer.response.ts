import { OfferPosition, OfferStatus } from '@app/common/prisma/.generated/enums';
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';

export class OfferResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: 'Welcome Bonus' })
  @Expose()
  public readonly offerType!: string;

  @ApiProperty({ example: '200% up to $1000' })
  @Expose()
  public readonly title!: string;

  @ApiProperty({ example: '+100 Free Spins on Gates of Olympus' })
  @Expose()
  public readonly description!: string;

  @ApiProperty({ example: ['24/7 support', 'Crypto friendly', 'Fast Withdrawals'] })
  @Expose()
  public readonly features!: string[];

  @ApiProperty({ example: ['Step 1', 'Step 2', 'Step 3'] })
  @Expose()
  public readonly howToClaim!: string[];

  @ApiProperty({ example: 'Rewards20' })
  @Expose()
  public readonly promoCode!: string | null;

  @ApiProperty({ example: 'https://stake.com/bonus/reward20' })
  @Expose()
  public readonly promoLink!: string | null;

  @ApiProperty({ example: OfferStatus.ACTIVE })
  @Expose()
  public readonly status!: OfferStatus;

  @ApiProperty({ example: OfferPosition.TOP })
  @Expose()
  public readonly position!: OfferPosition;

  // @ApiProperty({ example: { name: 'KICK' } })
  // @Type(() => PlatformResponse)
  // @Expose()
  // public readonly platform!: PlatformResponse;

  static prismaSelect() {
    return {
      id: true,
      offerType: true,
      title: true,
      description: true,
      features: true,
      howToClaim: true,
      promoCode: true,
      promoLink: true,
      status: true,
      position: true,
      // platform: { select: PlatformResponse.prismaSelect() },
      creatorId: true,
      createdAt: true,
      updatedAt: true,
    } satisfies Prisma.OfferExclusiveSelect;
  }
}
