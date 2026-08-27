import { CasinoProviderProposeStatus, CasinoProviderTypeEnum, Prisma } from '@app/common/prisma/.generated/client';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { arrayTransformer } from '@app/common/shared/transformers/array.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';

export enum FindCasinoProviderProposesAdminQuerySort {
  CREATED_AT = 'CREATED_AT',
  UPDATED_AT = 'UPDATED_AT',
  NAME = 'NAME',
  STATUS = 'STATUS',
}

export class FindCasinoProviderProposesAdminQuery extends PaginatedQuery {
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
    enum: CasinoProviderProposeStatus,
    isArray: true,
    required: false,
    nullable: false,
  })
  @IsEnum(CasinoProviderProposeStatus, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly statuses?: CasinoProviderProposeStatus[];

  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly creatorIds?: string[];

  @ApiProperty({
    enum: FindCasinoProviderProposesAdminQuerySort,
    required: false,
    nullable: false,
    default: FindCasinoProviderProposesAdminQuerySort.CREATED_AT,
  })
  @IsEnum(FindCasinoProviderProposesAdminQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindCasinoProviderProposesAdminQuerySort = FindCasinoProviderProposesAdminQuerySort.CREATED_AT;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.desc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.desc;
}
