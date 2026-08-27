import { booleanTransformer } from '@app/common/shared/transformers/boolean.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';
import { FindLootboxesUserQuery } from './find-lootboxes.user.query';

export class FindLootboxesCreatorQuery extends FindLootboxesUserQuery {
  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isDeleted?: boolean;
}
