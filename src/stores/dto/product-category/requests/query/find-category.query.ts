import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { booleanTransformer } from '@app/common/shared/transformers/boolean.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

export abstract class FindCategoryQuery extends PaginatedQuery {
  @ApiProperty({ type: 'boolean', isArray: false, required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isDefault?: boolean;

  @ApiProperty({
    description: 'Search by category name',
    required: false,
    example: 'Widget',
  })
  @IsOptional()
  @IsString()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    description: 'Filter by category Slug',
    required: false,
    example: 1,
  })
  @IsOptional()
  @Type(() => String)
  @MaxLength(100)
  public readonly slug?: string;
}
