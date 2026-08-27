import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { SubscriptionReferralStatus } from '../../../../../../libs/common/src/prisma/.generated/enums';

export class UpdateReferralCreatorBody {
  @ApiProperty({ enum: SubscriptionReferralStatus, required: false, nullable: false })
  @IsEnum(SubscriptionReferralStatus)
  @IsOptional()
  @Type(() => String)
  public readonly status?: SubscriptionReferralStatus;
}
