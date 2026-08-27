import { CashRewardPaymentStatus } from '@app/common/prisma/.generated/enums';
import { IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { nullTransformer } from '@app/common/shared/transformers/null.transformer';

export class UpdateChallengePayoutStatusBody {
  @ApiProperty({
    description: 'Challenge payout status',
    required: true,
    example: CashRewardPaymentStatus.PENDING,
    enum: CashRewardPaymentStatus,
  })
  @IsEnum(CashRewardPaymentStatus)
  @Type(() => String)
  public readonly statusPayment!: CashRewardPaymentStatus;

  @ApiProperty({ type: 'string', required: false, nullable: true })
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly prizeAddress?: string | null;

  @ApiProperty({ type: 'string', required: false, nullable: true })
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly prizeTransaction?: string | null;
}
