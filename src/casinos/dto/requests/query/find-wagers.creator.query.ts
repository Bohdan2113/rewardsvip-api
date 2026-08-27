import { Prisma } from '@app/common/prisma/.generated/client';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { arrayTransformer } from '@app/common/shared/transformers/array.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsDate, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { DateTime } from 'luxon';
import { booleanTransformer } from '../../../../../libs/common/src/shared/transformers/boolean.transformer';

export enum FindWagersCreatorQuerySort {
  'CREATED_AT' = 'CREATED_AT',
  'UPDATED_AT' = 'UPDATED_AT',
  'WAGERED' = 'WAGERED',
  'PROVIDER' = 'PROVIDER',
  'CASINO_USERNAME' = 'CASINO_USERNAME',
}

export class FindWagersCreatorQuery extends PaginatedQuery {
  @ApiProperty({
    type: 'string',
    format: 'date-time',
    required: false,
    nullable: false,
    example: DateTime.now().startOf('year'),
  })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  public readonly fromDate?: Date;

  @ApiProperty({
    type: 'string',
    format: 'date-time',
    required: false,
    nullable: false,
    example: DateTime.now().endOf('year'),
  })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  public readonly toDate?: Date;

  @ApiProperty({ type: 'boolean', isArray: false, required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isRegistered?: boolean;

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
    enum: FindWagersCreatorQuerySort,
    required: false,
    nullable: false,
    default: FindWagersCreatorQuerySort.CREATED_AT,
  })
  @IsEnum(FindWagersCreatorQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindWagersCreatorQuerySort = FindWagersCreatorQuerySort.CREATED_AT;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.desc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.desc;
}
