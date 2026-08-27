import { WalletType } from '@app/common/prisma/.generated/client';
import { SortOrder } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export abstract class BaseFindStoresQuery extends PaginatedQuery {
  @ApiProperty({
    description: 'Search by store slug',
    required: false,
    example: 'global-store',
  })
  @IsOptional()
  @IsString()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    description: 'Filter by store type',
    required: false,
    enum: WalletType,
    example: WalletType.GENERAL,
  })
  @IsOptional()
  @IsEnum(WalletType)
  @Type(() => String)
  public readonly type?: WalletType;

  @ApiProperty({
    enum: SortOrder,
    required: false,
    default: SortOrder.desc,
    description: 'Sort direction',
  })
  @IsEnum(SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: SortOrder = SortOrder.desc;
}
