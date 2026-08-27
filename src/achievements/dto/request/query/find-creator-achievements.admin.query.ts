import { arrayTransformer } from '@app/common/shared/transformers/array.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsOptional, IsUUID } from 'class-validator';
import { FindCreatorAchievementsCreatorQuery } from 'src/achievements/dto/request/query/find-creator-achievements.creator.query';

export class FindCreatorAchievementsAdminQuery extends FindCreatorAchievementsCreatorQuery {
  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly creatorIds?: string[];
}
