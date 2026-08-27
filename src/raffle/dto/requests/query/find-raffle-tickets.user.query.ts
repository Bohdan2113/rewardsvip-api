import { RaffleStatus } from '@app/common/prisma/.generated/enums';
import { SortOrder } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { arrayTransformer } from '@app/common/shared/transformers/array.transformer';
import { booleanTransformer } from '@app/common/shared/transformers/boolean.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsArray, IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';

export enum FindRaffleTicketsUserQuerySort {
  CREATED_AT = 'CREATED_AT',
  START_AT = 'START_AT',
  END_AT = 'END_AT',
}

export abstract class FindRaffleTicketsUserQuery extends PaginatedQuery {
  @ApiProperty({
    description: 'When true, only return win tickets',
    required: false,
    example: true,
  })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isWinner?: boolean;

  @ApiProperty({
    enum: FindRaffleTicketsUserQuerySort,
    required: false,
    default: FindRaffleTicketsUserQuerySort.CREATED_AT,
  })
  @IsEnum(FindRaffleTicketsUserQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindRaffleTicketsUserQuerySort = FindRaffleTicketsUserQuerySort.CREATED_AT;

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
    enum: RaffleStatus,
    isArray: true,
    required: false,
    description: 'Filter by one or more statuses (comma-separated in query string)',
  })
  @IsOptional()
  @IsArray()
  @IsEnum(RaffleStatus, { each: true })
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly status?: RaffleStatus[];

  @ApiProperty({
    description: 'Filter by raffle slug',
    required: false,
    example: 'summer-giveaway',
  })
  @IsOptional()
  @IsString()
  @Type(() => String)
  public readonly slug?: string;

  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    description: 'Filter by store slug',
    required: false,
    example: 'my-awesome-store',
  })
  @IsOptional()
  @IsString()
  @Type(() => String)
  public readonly storeSlug?: string;
}
