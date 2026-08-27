import { WaitlistStatus } from '@app/common/prisma/.generated/enums';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { Prisma } from '../../../../../libs/common/src/prisma/.generated/client';
import { PaginatedQuery } from '../../../../../libs/common/src/shared/dto/requests/query/paginated.query';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';

export enum FindContactsAdminQuerySort {
  'CREATED_AT' = 'CREATED_AT',
  'UPDATED_AT' = 'UPDATED_AT',
  'USERNAME' = 'USERNAME',
  'STATUS' = 'STATUS',
}

export class FindContactsAdminQuery extends PaginatedQuery {
  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false })
  @IsOptional()
  @IsUUID('4', { each: true })
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly userIds?: string[];

  @ApiProperty({ enum: WaitlistStatus, isArray: true, required: false })
  @IsOptional()
  @IsEnum(WaitlistStatus, { each: true })
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly statuses?: WaitlistStatus[];

  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    enum: FindContactsAdminQuerySort,
    required: false,
    nullable: false,
    default: FindContactsAdminQuerySort.CREATED_AT,
  })
  @IsEnum(FindContactsAdminQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindContactsAdminQuerySort = FindContactsAdminQuerySort.CREATED_AT;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.desc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.desc;
}
