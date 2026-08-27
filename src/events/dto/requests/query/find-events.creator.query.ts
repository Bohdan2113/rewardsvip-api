import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsDate, IsEnum, IsOptional, IsString } from 'class-validator';
import { EventType, Prisma } from '../../../../../libs/common/src/prisma/.generated/client';
import { PaginatedQuery } from '../../../../../libs/common/src/shared/dto/requests/query/paginated.query';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';

export enum FindEventsCreatorQuerySort {
  'CREATED_AT' = 'CREATED_AT',
  'UPDATED_AT' = 'UPDATED_AT',
  'STARTING_AT' = 'STARTING_AT',
  'ENDEDING_AT' = 'ENDEDING_AT',
  'TYPE' = 'TYPE',
}

export class FindEventsCreatorQuery extends PaginatedQuery {
  @ApiProperty({ type: 'string', format: 'date-time', required: false })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  public readonly fromDate?: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: false })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  public readonly toDate?: Date;

  @ApiProperty({ enum: EventType, isArray: true, required: false })
  @IsEnum(EventType, { each: true })
  @IsOptional()
  @Transform(arrayTransformer)
  public readonly types?: EventType[];

  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    enum: FindEventsCreatorQuerySort,
    required: false,
    nullable: false,
    default: FindEventsCreatorQuerySort.STARTING_AT,
  })
  @IsEnum(FindEventsCreatorQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindEventsCreatorQuerySort = FindEventsCreatorQuerySort.STARTING_AT;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.desc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.desc;
}
