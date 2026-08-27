import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { Prisma, ProviderEnum } from '../../../../../libs/common/src/prisma/.generated/client';
import { PaginatedQuery } from '../../../../../libs/common/src/shared/dto/requests/query/paginated.query';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';

export enum FindSubscriptionsUserQuerySort {
  'ID' = 'ID',
  'ORDER' = 'ORDER',
  'USERNAME' = 'USERNAME',
  'CREATED_AT' = 'CREATED_AT',
}

export class FindSubscriptionsUserQuery extends PaginatedQuery {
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
    enum: FindSubscriptionsUserQuerySort,
    required: false,
    nullable: false,
    default: FindSubscriptionsUserQuerySort.CREATED_AT,
  })
  @IsEnum(FindSubscriptionsUserQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindSubscriptionsUserQuerySort = FindSubscriptionsUserQuerySort.CREATED_AT;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.desc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.desc;
}
