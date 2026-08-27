import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { SubscriptionReferralUserResponse } from '../../../casinos/dto/responses/subscription-referral.user.response';
import { SubscriptionUserResponse } from '../../../subscriptions/dto/responses/subscription.user.response';
import { CreatorPublicResponse } from './creator.public.response';

export class CreatorUserResponse extends CreatorPublicResponse {
  @ApiProperty({ type: () => SubscriptionUserResponse, isArray: true, required: true, nullable: false })
  @Expose()
  @Type(() => SubscriptionUserResponse)
  public readonly subscribers!: SubscriptionUserResponse[];

  static prismaSelect(userId: string) {
    return {
      ...CreatorPublicResponse.prismaSelect(),

      subscribers: {
        where: { subscriberId: userId },
        select: {
          ...SubscriptionUserResponse.prismaSelect(),
          referrals: { select: SubscriptionReferralUserResponse.prismaSelect() },
        },
      },
    } satisfies Prisma.Args<PrismaService['$']['user'], 'findUnique'>['select'];
  }
}
