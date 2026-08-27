import { LiveStreamLeaderboardExcludeType, Prisma } from '@app/common/prisma/.generated/client';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { arrayTransformer } from '@app/common/shared/transformers/array.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';

export enum FindLiveStreamsLeaderboardsExcludesCreatorQuerySort {
  'ID' = 'ID',
  'TYPE' = 'TYPE',
  'CREATED_AT' = 'CREATED_AT',
}

export class FindLiveStreamsLeaderboardsExcludesCreatorQuery extends PaginatedQuery {
  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly leaderboardIds?: string[];

  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly userIds?: string[];

  @ApiProperty({ enum: LiveStreamLeaderboardExcludeType, isArray: true, required: false, nullable: false })
  @IsEnum(LiveStreamLeaderboardExcludeType, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly types?: LiveStreamLeaderboardExcludeType[];

  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    enum: FindLiveStreamsLeaderboardsExcludesCreatorQuerySort,
    required: false,
    nullable: false,
    default: FindLiveStreamsLeaderboardsExcludesCreatorQuerySort.CREATED_AT,
  })
  @IsEnum(FindLiveStreamsLeaderboardsExcludesCreatorQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindLiveStreamsLeaderboardsExcludesCreatorQuerySort =
    FindLiveStreamsLeaderboardsExcludesCreatorQuerySort.CREATED_AT;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.desc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.desc;
}
