import { LiveStreamLeaderboardPeriod, LiveStreamLeaderboardStatus, Prisma } from '@app/common/prisma/.generated/client';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { arrayTransformer } from '@app/common/shared/transformers/array.transformer';
import { booleanTransformer } from '@app/common/shared/transformers/boolean.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsDate, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';

export enum FindLiveStreamsLeaderboardsPublicQuerySort {
  'IS_PRIMARY' = 'IS_PRIMARY',
  'SUMMARY_CASH' = 'SUMMARY_CASH',
  'STARTED_AT' = 'STARTED_AT',
  'CREATED_AT' = 'CREATED_AT',
  'NAME' = 'NAME',
}

export class FindLiveStreamsLeaderboardsPublicQuery extends PaginatedQuery {
  @ApiProperty({ type: 'string', format: 'date-time', isArray: false, required: false, nullable: false })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  public readonly startedAtGte?: Date;

  @ApiProperty({ type: 'string', format: 'date-time', isArray: false, required: false, nullable: false })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  public readonly startedAtLte?: Date;

  @ApiProperty({ type: 'string', format: 'date-time', isArray: false, required: false, nullable: false })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  public readonly endedAtGte?: Date;

  @ApiProperty({ type: 'string', format: 'date-time', isArray: false, required: false, nullable: false })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  public readonly endedAtLte?: Date;

  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isPaused?: boolean;

  @ApiProperty({ type: 'boolean', isArray: false, required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isGlobal?: boolean;

  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isPrimary?: boolean;

  @ApiProperty({ enum: LiveStreamLeaderboardPeriod, isArray: true, required: false, nullable: false })
  @IsEnum(LiveStreamLeaderboardPeriod, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly periods?: LiveStreamLeaderboardPeriod[];

  @ApiProperty({ enum: LiveStreamLeaderboardStatus, isArray: true, required: false, nullable: false })
  @IsEnum(LiveStreamLeaderboardStatus, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly statuses?: LiveStreamLeaderboardStatus[];

  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('all', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly creatorIds?: string[];

  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    enum: FindLiveStreamsLeaderboardsPublicQuerySort,
    required: false,
    nullable: false,
    default: FindLiveStreamsLeaderboardsPublicQuerySort.NAME,
  })
  @IsEnum(FindLiveStreamsLeaderboardsPublicQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindLiveStreamsLeaderboardsPublicQuerySort = FindLiveStreamsLeaderboardsPublicQuerySort.NAME;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.desc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.desc;
}
