import {
  InventoryItemSource,
  ProductType,
  RaffleTypes,
  StoreChallengeType,
  TransactionTag,
  TransactionType,
  WalletType,
} from '@app/common/prisma/.generated/enums';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsDate, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { arrayTransformer } from '../../../../libs/common/src/shared/transformers/array.transformer';

export enum FindTransactionsUserQuerySort {
  'ID' = 'ID',
  'TAG' = 'TAG',
  'TYPE' = 'TYPE',
  'AMOUNT' = 'AMOUNT',
  'CREATED_AT' = 'CREATED_AT',
  'UPDATED_AT' = 'UPDATED_AT',
}

export class FindTransactionsUserQuery extends PaginatedQuery {
  @ApiProperty({ enum: TransactionTag, isArray: true, required: false })
  @IsOptional()
  @IsEnum(TransactionTag, { each: true })
  @Transform(arrayTransformer)
  public readonly tag?: TransactionTag[];

  @ApiProperty({ enum: TransactionType, isArray: true, required: false })
  @IsOptional()
  @IsEnum(TransactionType, { each: true })
  @Transform(arrayTransformer)
  public readonly type?: TransactionType[];

  @ApiProperty({ enum: WalletType, isArray: true, required: false })
  @IsOptional()
  @IsEnum(WalletType, { each: true })
  @Transform(arrayTransformer)
  public readonly walletTypes?: WalletType[];

  @ApiProperty({ enum: StoreChallengeType, isArray: true, required: false })
  @IsOptional()
  @IsEnum(StoreChallengeType, { each: true })
  @Transform(arrayTransformer)
  public readonly challengeTypes?: StoreChallengeType[];

  @ApiProperty({ enum: RaffleTypes, isArray: true, required: false })
  @IsOptional()
  @IsEnum(RaffleTypes, { each: true })
  @Transform(arrayTransformer)
  public readonly raffleTypes?: RaffleTypes[];

  @ApiProperty({ enum: ProductType, isArray: true, required: false })
  @IsOptional()
  @IsEnum(ProductType, { each: true })
  @Transform(arrayTransformer)
  public readonly inventoryItemTypes?: ProductType[];

  @ApiProperty({ enum: InventoryItemSource, isArray: true, required: false })
  @IsOptional()
  @IsEnum(InventoryItemSource, { each: true })
  @Transform(arrayTransformer)
  public readonly inventoryItemSources?: InventoryItemSource[];

  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false })
  @IsOptional()
  @IsUUID('4', { each: true })
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly creatorIds?: string[];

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

  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    enum: FindTransactionsUserQuerySort,
    required: false,
    nullable: false,
    default: FindTransactionsUserQuerySort.CREATED_AT,
  })
  @IsEnum(FindTransactionsUserQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindTransactionsUserQuerySort = FindTransactionsUserQuerySort.CREATED_AT;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.desc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.desc;
}
