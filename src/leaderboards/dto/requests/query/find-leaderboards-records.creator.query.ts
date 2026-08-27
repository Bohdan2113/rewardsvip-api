import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';
import { FindLeaderboardsRecordsPublicQuery } from './find-leaderboards-records.public.query';
import { CashRewardPaymentStatus } from '@app/common/prisma/.generated/enums';

export class FindLeaderboardsRecordsCreatorQuery extends FindLeaderboardsRecordsPublicQuery {
  @ApiProperty({ enum: CashRewardPaymentStatus, isArray: true, required: false, nullable: false })
  @IsEnum(CashRewardPaymentStatus, { each: true })
  @IsOptional()
  @Transform(arrayTransformer)
  public readonly statusesPayment?: CashRewardPaymentStatus[];

  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly leaderboardIds?: string[];
}
