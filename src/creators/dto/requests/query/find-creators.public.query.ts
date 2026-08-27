import { LiveStreamCategory, Prisma, ProviderEnum } from '@app/common/prisma/.generated/client';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsDate, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';
import { booleanTransformer } from '../../../../../libs/common/src/shared/transformers/boolean.transformer';

export enum FindCreatorsPublicQuerySort {
  'ID' = 'ID',
  'EMAIL' = 'EMAIL',
  'IS_LIVE' = 'IS_LIVE',
  'USERNAME' = 'USERNAME',
  'CREATED_AT' = 'CREATED_AT',
  'SUBSCRIPTIONS' = 'SUBSCRIPTIONS',
}

export class FindCreatorsPublicQuery extends PaginatedQuery {
  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly creatorIds?: string[];

  @ApiProperty({ type: 'string', format: 'date-time', required: false, nullable: false })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  public readonly fromDate?: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: false, nullable: false })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  public readonly toDate?: Date;

  @ApiProperty({ type: 'boolean', isArray: false, required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly hasCasinoConnections?: boolean;

  @ApiProperty({ type: 'boolean', isArray: false, required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isFaux?: boolean;

  @ApiProperty({ enum: ProviderEnum, isArray: true, required: false, nullable: false })
  @IsEnum(ProviderEnum, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly providers?: ProviderEnum[];

  @ApiProperty({ enum: LiveStreamCategory, isArray: true, required: false })
  @IsEnum(LiveStreamCategory, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly categories?: LiveStreamCategory[];

  @ApiProperty({ type: 'string', isArray: true, required: false, nullable: false })
  @IsString({ each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly casinos?: string[];

  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly casinosIds?: string[];

  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    enum: FindCreatorsPublicQuerySort,
    required: false,
    nullable: false,
    default: FindCreatorsPublicQuerySort.SUBSCRIPTIONS,
  })
  @IsEnum(FindCreatorsPublicQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindCreatorsPublicQuerySort = FindCreatorsPublicQuerySort.SUBSCRIPTIONS;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.desc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.desc;
}
