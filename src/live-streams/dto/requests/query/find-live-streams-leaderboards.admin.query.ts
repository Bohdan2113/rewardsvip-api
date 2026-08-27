import { arrayTransformer } from '@app/common/shared/transformers/array.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsOptional, IsUUID } from 'class-validator';
import { FindLiveStreamsLeaderboardsPublicQuery } from 'src/live-streams/dto/requests/query/find-live-streams-leaderboards.public.query';

export class FindLiveStreamsLeaderboardsAdminQuery extends FindLiveStreamsLeaderboardsPublicQuery {
  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly participantIds?: string[];
}
