import { booleanTransformer } from '@app/common/shared/transformers/boolean.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';
import { FindLootboxesPublicQuery } from './find-lootboxes.public.query';

export class FindLootboxesUserQuery extends FindLootboxesPublicQuery {
  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isFavorite?: boolean;
}
