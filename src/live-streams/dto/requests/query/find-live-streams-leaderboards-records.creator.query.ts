import { CashRewardPaymentStatus } from '@app/common/prisma/.generated/enums';
import { arrayTransformer } from '@app/common/shared/transformers/array.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { FindLiveStreamsLeaderboardsRecordsPublicQuery } from 'src/live-streams/dto/requests/query/find-live-streams-leaderboards-records.public.query';

export class FindLiveStreamLeaderboardsRecordsCreatorQuery extends FindLiveStreamsLeaderboardsRecordsPublicQuery {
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
