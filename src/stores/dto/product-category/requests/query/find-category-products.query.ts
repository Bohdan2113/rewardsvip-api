import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { booleanTransformer } from '@app/common/shared/transformers/boolean.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export abstract class FindCategoryProductsQuery extends PaginatedQuery {
  @ApiProperty({
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isDeleted?: boolean;

  @ApiProperty({
    description: 'Search by category name',
    required: false,
    example: 'Widget',
  })
  @IsOptional()
  @IsString()
  @Type(() => String)
  public readonly search?: string;
}
