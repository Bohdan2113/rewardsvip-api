import { CashRewardPaymentStatus } from '@app/common/prisma/.generated/enums';
import { nullTransformer } from '@app/common/shared/transformers/null.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';

export class UpdateLiveStreamLeaderboardRecordCreatorBody {
  @ApiProperty({ enum: CashRewardPaymentStatus, required: false, nullable: false })
  @IsEnum(CashRewardPaymentStatus)
  @IsOptional()
  @Type(() => String)
  public readonly statusPayment?: CashRewardPaymentStatus;

  @ApiProperty({ type: 'string', required: false, nullable: true })
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly prizeAddress?: string | null;

  @ApiProperty({ type: 'string', required: false, nullable: true })
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly prizeTransaction?: string | null;
}
