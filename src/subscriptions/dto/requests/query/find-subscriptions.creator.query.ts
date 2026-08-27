import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { Prisma, ProviderEnum } from '../../../../../libs/common/src/prisma/.generated/client';
import { PaginatedQuery } from '../../../../../libs/common/src/shared/dto/requests/query/paginated.query';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';

export enum FindSubscriptionsCreatorQuerySort {
  ID = 'ID',
  USERNAME = 'USERNAME',
  CREATED_AT = 'CREATED_AT',
  UPDATED_AT = 'UPDATED_AT',
  TOTAL_EARNED = 'TOTAL_EARNED',
  TOTAL_WAGERED = 'TOTAL_WAGERED',
}

export class FindSubscriptionsCreatorQuery extends PaginatedQuery {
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
    enum: FindSubscriptionsCreatorQuerySort,
    required: false,
    nullable: false,
    default: FindSubscriptionsCreatorQuerySort.CREATED_AT,
  })
  @IsEnum(FindSubscriptionsCreatorQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindSubscriptionsCreatorQuerySort = FindSubscriptionsCreatorQuerySort.CREATED_AT;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.desc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.desc;
}
