import { Prisma, ProviderEnum } from '@app/common/prisma/.generated/client';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { arrayTransformer } from '@app/common/shared/transformers/array.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';

export enum FindUsersCreatorQuerySort {
  'ID' = 'ID',
  'EMAIL' = 'EMAIL',
  'USERNAME' = 'USERNAME',
  'CREATED_AT' = 'CREATED_AT',
  'LAST_LOGIN_AT' = 'LAST_LOGIN_AT',
}

export class FindUsersCreatorQuery extends PaginatedQuery {
  @ApiProperty({ enum: ProviderEnum, isArray: true, required: false, nullable: false })
  @IsEnum(ProviderEnum, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly providers?: ProviderEnum[];

  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly casinos?: string[];

  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    enum: FindUsersCreatorQuerySort,
    required: false,
    nullable: false,
    default: FindUsersCreatorQuerySort.CREATED_AT,
  })
  @IsEnum(FindUsersCreatorQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindUsersCreatorQuerySort = FindUsersCreatorQuerySort.CREATED_AT;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.desc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.desc;
}
