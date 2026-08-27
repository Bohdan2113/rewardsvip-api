import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { Prisma, StaffPermission, StaffStatus } from '../../../../../libs/common/src/prisma/.generated/client';
import { PaginatedQuery } from '../../../../../libs/common/src/shared/dto/requests/query/paginated.query';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';

export enum FindStaffsCreatorQuerySort {
  'ID' = 'ID',
  'STATUS' = 'STATUS',
  'CREATED_AT' = 'CREATED_AT',
  'UPDATED_AT' = 'UPDATED_AT',
}

export class FindStaffsCreatorQuery extends PaginatedQuery {
  @ApiProperty({ enum: StaffPermission, isArray: true, required: false, nullable: false })
  @IsEnum(StaffPermission, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly permissions?: StaffPermission[];

  @ApiProperty({ enum: StaffStatus, isArray: true, required: false, nullable: false })
  @IsEnum(StaffStatus, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly statuses?: StaffStatus[];

  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    enum: FindStaffsCreatorQuerySort,
    required: false,
    nullable: false,
    default: FindStaffsCreatorQuerySort.CREATED_AT,
  })
  @IsEnum(FindStaffsCreatorQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindStaffsCreatorQuerySort = FindStaffsCreatorQuerySort.CREATED_AT;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.desc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.desc;
}
