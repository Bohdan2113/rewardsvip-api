import { SortOrder } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export enum FindRaffleEntriesUserQuerySort {
  ENTRIES = 'ENTRIES',
}

export abstract class FindRaffleEntriesUserQuery extends PaginatedQuery {
  @ApiProperty({
    enum: FindRaffleEntriesUserQuerySort,
    required: false,
    default: FindRaffleEntriesUserQuerySort.ENTRIES,
  })
  @IsEnum(FindRaffleEntriesUserQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindRaffleEntriesUserQuerySort = FindRaffleEntriesUserQuerySort.ENTRIES;

  @ApiProperty({
    enum: SortOrder,
    required: false,
    default: SortOrder.desc,
  })
  @IsEnum(SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: SortOrder = SortOrder.desc;

  @ApiProperty({
    description: 'Filter by raffle slug',
    required: false,
    example: 'summer-giveaway',
  })
  @IsString()
  @Type(() => String)
  public readonly slug!: string;

  @ApiProperty({
    description: 'Filter by store slug',
    required: false,
    example: 'my-awesome-store',
  })
  @IsString()
  @Type(() => String)
  public readonly storeSlug!: string;
}
