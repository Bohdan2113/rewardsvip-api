import { Transform, Type } from 'class-transformer';
import { FindLeaderboardsPublicQuery } from './find-leaderboards.public.query';
import { arrayTransformer } from '@app/common/shared/transformers/array.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';

export class FindLeaderboardsAdminQuery extends FindLeaderboardsPublicQuery {
  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly participantIds?: string[];
}
