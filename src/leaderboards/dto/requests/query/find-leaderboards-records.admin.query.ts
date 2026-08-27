import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsOptional, IsUUID } from 'class-validator';
import { FindLeaderboardsRecordsCreatorQuery } from 'src/leaderboards/dto/requests/query/find-leaderboards-records.creator.query';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';

export class FindLeaderboardsRecordsAdminQuery extends FindLeaderboardsRecordsCreatorQuery {
  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly creatorIds?: string[];
}
