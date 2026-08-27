import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsOptional, IsUUID } from 'class-validator';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';
import { booleanTransformer } from '../../../../../libs/common/src/shared/transformers/boolean.transformer';
import { FindInventoryItemsUserQuery } from './find-inventory-items.user.query';

export class FindInventoryItemsCreatorQuery extends FindInventoryItemsUserQuery {
  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly userIds?: string[];

  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isDeleted?: boolean;
}
