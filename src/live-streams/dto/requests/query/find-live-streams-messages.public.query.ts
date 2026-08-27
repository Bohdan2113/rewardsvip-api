import { LiveStreamMessageProvider, Prisma } from '@app/common/prisma/.generated/client';
import { CursorQuery } from '@app/common/shared/dto/requests/query/cursor.query';
import { booleanTransformer } from '@app/common/shared/transformers/boolean.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';

export enum FindLiveStreamsMessagesPublicQuerySort {
  CREATED_AT = 'CREATED_AT',
  UPDATED_AT = 'UPDATED_AT',
}

export class FindLiveStreamsMessagesPublicQuery extends CursorQuery {
  @ApiProperty({ enum: LiveStreamMessageProvider, isArray: true, required: false, nullable: false })
  @IsEnum(LiveStreamMessageProvider, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly providers?: LiveStreamMessageProvider[];

  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isPinned?: boolean;

  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    enum: FindLiveStreamsMessagesPublicQuerySort,
    required: false,
    nullable: false,
    default: FindLiveStreamsMessagesPublicQuerySort.CREATED_AT,
  })
  @IsEnum(FindLiveStreamsMessagesPublicQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindLiveStreamsMessagesPublicQuerySort = FindLiveStreamsMessagesPublicQuerySort.CREATED_AT;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.desc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.desc;
}
