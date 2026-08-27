import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsUUID } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { SubscriptionCreatorResponse } from '../../../subscriptions/dto/responses/subscription.creator.response';
import { SubscriptionReferralUserResponse } from './subscription-referral.user.response';

export class SubscriptionReferralCreatorResponse extends SubscriptionReferralUserResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Expose()
  @Type(() => String)
  public readonly subscriptionId!: string;

  @ApiProperty({ type: () => SubscriptionCreatorResponse, required: true, nullable: false })
  @Expose()
  @Type(() => SubscriptionCreatorResponse)
  public readonly subscription!: SubscriptionCreatorResponse;

  static prismaSelect() {
    return {
      ...SubscriptionReferralUserResponse.prismaSelect(),

      subscriptionId: true,
      subscription: { select: SubscriptionCreatorResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['subscriptionReferral'], 'findUnique'>['select'];
  }
}
