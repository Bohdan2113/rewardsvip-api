import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsDate, IsInt, IsNumber, IsUUID } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { SubscriptionReferralUserResponse } from '../../../casinos/dto/responses/subscription-referral.user.response';
import { CreatorPublicResponse } from '../../../creators/dto/responses/creator.public.response';
import { UserPublicResponse } from '../../../users/dto/responses/user.public.response';
import { SubscriptionStatisticUserResponse } from './subscription-statistic.user.response copy';

export class SubscriptionUserResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly order!: number;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @IsDate()
  @Expose()
  @Type(() => Date)
  public readonly createdAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @IsDate()
  @Expose()
  @Type(() => Date)
  public readonly updatedAt!: Date;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: true })
  @IsNumber()
  @Expose()
  @Type(() => String)
  public readonly subscriberId!: string;

  @ApiProperty({ type: () => UserPublicResponse, required: true, nullable: true })
  @Expose()
  @Type(() => UserPublicResponse)
  public readonly subscriber!: UserPublicResponse;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: true })
  @IsNumber()
  @Expose()
  @Type(() => String)
  public readonly subscribedToId!: string;

  @ApiProperty({ type: () => CreatorPublicResponse, required: true, nullable: true })
  @Expose()
  @Type(() => CreatorPublicResponse)
  public readonly subscribedTo!: CreatorPublicResponse;

  @ApiProperty({ type: () => SubscriptionStatisticUserResponse, required: true, nullable: false })
  @Expose()
  @Type(() => SubscriptionStatisticUserResponse)
  public readonly statistic!: SubscriptionStatisticUserResponse | null;

  @ApiProperty({ type: () => SubscriptionReferralUserResponse, isArray: true, required: true, nullable: true })
  @Expose()
  @Type(() => SubscriptionReferralUserResponse)
  public readonly referrals?: SubscriptionReferralUserResponse[];

  static prismaSelect() {
    return {
      id: true,
      order: true,
      createdAt: true,
      updatedAt: true,
      subscriberId: true,
      subscriber: { select: UserPublicResponse.prismaSelect() },
      subscribedToId: true,
      subscribedTo: { select: CreatorPublicResponse.prismaSelect() },
      statistic: { select: SubscriptionStatisticUserResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['subscription'], 'findUnique'>['select'];
  }
}
