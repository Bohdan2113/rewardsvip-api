import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { Prisma, WalletType } from '../../../../../libs/common/src/prisma/.generated/client';
import { PaginatedQuery } from '../../../../../libs/common/src/shared/dto/requests/query/paginated.query';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';

export enum FindWalletsUserQuerySort {
  'ID' = 'ID',
  'BALANCE' = 'BALANCE',
  'CREATED_AT' = 'CREATED_AT',
  'UPDATED_AT' = 'UPDATED_AT',
}

export class FindWalletsUserQuery extends PaginatedQuery {
  @ApiProperty({ enum: WalletType, isArray: true, required: false, nullable: false })
  @IsEnum(WalletType, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly types?: WalletType[];

  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('all')
  @IsOptional()
  @Transform(arrayTransformer)
  public readonly storeIds?: string[];

  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly creatorIds?: string[];

  @ApiProperty({ type: 'string', isArray: true, required: false, nullable: false })
  @IsString({ each: true })
  @IsOptional()
  @Transform(arrayTransformer)
  public readonly creatorUsernames?: string[];

  @ApiProperty({ type: 'string', isArray: true, required: false, nullable: false })
  @IsString({ each: true })
  @IsOptional()
  @Transform(arrayTransformer)
  public readonly creatorSlugs?: string[];

  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    enum: FindWalletsUserQuerySort,
    required: false,
    nullable: false,
    default: FindWalletsUserQuerySort.CREATED_AT,
  })
  @IsEnum(FindWalletsUserQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindWalletsUserQuerySort = FindWalletsUserQuerySort.CREATED_AT;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.desc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.desc;
}
