import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsOptional, IsUUID } from 'class-validator';
import { ChallengeProgressHistoryReviewsCreatorQuery } from 'src/challenges/dto/request/query/challenge-progress-history-reviews.creator.query';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';

export class ChallengeProgressHistoryReviewsAdminQuery extends ChallengeProgressHistoryReviewsCreatorQuery {
  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly creatorIds?: string[];
}
