import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';
import { booleanTransformer } from '../../../../../libs/common/src/shared/transformers/boolean.transformer';

export class UpdateLootboxFavoriteBody {
  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isFavorite?: boolean;
}
