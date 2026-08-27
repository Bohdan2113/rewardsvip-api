import { LeaderboardExcludeType, Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { PaginatedQuery } from '../../../../../libs/common/src/shared/dto/requests/query/paginated.query';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';

export enum FindLeaderboardsExcludesCreatorQuerySort {
  'ID' = 'ID',
  'TYPE' = 'TYPE',
  'CREATED_AT' = 'CREATED_AT',
}

export class FindLeaderboardsExcludesCreatorQuery extends PaginatedQuery {
  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly leaderboardIds?: string[];

  @ApiProperty({ enum: LeaderboardExcludeType, isArray: true, required: false, nullable: false })
  @IsEnum(LeaderboardExcludeType, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly types?: LeaderboardExcludeType[];

  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    enum: FindLeaderboardsExcludesCreatorQuerySort,
    required: false,
    nullable: false,
    default: FindLeaderboardsExcludesCreatorQuerySort.CREATED_AT,
  })
  @IsEnum(FindLeaderboardsExcludesCreatorQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindLeaderboardsExcludesCreatorQuerySort = FindLeaderboardsExcludesCreatorQuerySort.CREATED_AT;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.desc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.desc;
}
