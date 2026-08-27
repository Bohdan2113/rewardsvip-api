import { arrayTransformer } from '@app/common/shared/transformers/array.transformer';
import { booleanTransformer } from '@app/common/shared/transformers/boolean.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { CasinoProviderTypeEnum, Prisma } from '../../../../../libs/common/src/prisma/.generated/client';
import { PaginatedQuery } from '../../../../../libs/common/src/shared/dto/requests/query/paginated.query';

export enum FindCasinoProviderPublicQuerySort {
  'POPULARITY' = 'POPULARITY',
  'CREATED_AT' = 'CREATED_AT',
  'NAME' = 'NAME',
}

export class FindCasinoProviderPublicQuery extends PaginatedQuery {
  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly creatorIds?: string[];

  @ApiProperty({ type: 'boolean', isArray: false, required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isIntegrated?: boolean;

  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    description: 'Platform type',
    enum: CasinoProviderTypeEnum,
    isArray: true,
    required: false,
    nullable: false,
  })
  @IsEnum(CasinoProviderTypeEnum, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly types?: CasinoProviderTypeEnum[];

  @ApiProperty({
    enum: FindCasinoProviderPublicQuerySort,
    required: false,
    nullable: false,
    default: FindCasinoProviderPublicQuerySort.NAME,
  })
  @IsEnum(FindCasinoProviderPublicQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindCasinoProviderPublicQuerySort = FindCasinoProviderPublicQuerySort.NAME;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.asc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.asc;
}
