import { booleanTransformer } from '@app/common/shared/transformers/boolean.transformer';
import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreateAchievementCreatorBody } from './create-achievement.creator.body';

export class UpdateAchievementCreatorBody extends PartialType(CreateAchievementCreatorBody) {
  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isDeleted?: boolean;
}
