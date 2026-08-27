import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsDate, IsEnum, IsInt, IsOptional, IsString, IsUUID } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma, SubscriptionReferralStatus } from '../../../../libs/common/src/prisma/.generated/client';
import { SubscriptionUserResponse } from '../../../subscriptions/dto/responses/subscription.user.response';
import { CasinoProviderCommonResponse } from './casino-provider.common.response';

export class SubscriptionReferralUserResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Expose()
  @Type(() => String)
  public readonly id!: string;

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

  @ApiProperty({ enum: SubscriptionReferralStatus, required: true, nullable: false })
  @IsEnum(SubscriptionReferralStatus)
  @Expose()
  @Type(() => String)
  public readonly status!: SubscriptionReferralStatus;

  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly verificationCode!: number;

  @ApiProperty({ type: () => CasinoProviderCommonResponse })
  @Expose()
  @Type(() => CasinoProviderCommonResponse)
  public readonly provider!: CasinoProviderCommonResponse;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly betId!: string | null;

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly casinoUsername!: string;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Expose()
  @Type(() => String)
  public readonly subscriptionId!: string;

  @ApiProperty({ type: () => SubscriptionUserResponse, required: true, nullable: false })
  @Expose()
  @Type(() => SubscriptionUserResponse)
  public readonly subscription!: SubscriptionUserResponse;

  static prismaSelect() {
    return {
      id: true,
      createdAt: true,
      updatedAt: true,
      status: true,
      verificationCode: true,
      provider: { select: CasinoProviderCommonResponse.prismaSelect() },
      betId: true,
      casinoUsername: true,
      subscriptionId: true,
      subscription: { select: SubscriptionUserResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['subscriptionReferral'], 'findUnique'>['select'];
  }
}
