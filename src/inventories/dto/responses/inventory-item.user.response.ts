import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { IsBoolean, IsUUID } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src';
import { InventoryItemSource, Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { Decimal } from '../../../../libs/common/src/prisma/.generated/internal/prismaNamespace';
import { LootboxOpenHistoryUserResponse } from '../../../lootboxes/dto/responses/lootbox-open-history.user.response';
import { StoreRaffleUserResponse } from '../../../raffle/dto/responses/users/find-raffle.user.response';
import { StoreProductPublicResponse } from '../../../stores/dto/product/responses/find-products.user.response';

@Exclude()
export class InventoryItemUserResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Type(() => String)
  @Expose()
  public readonly id!: string;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Type(() => Date)
  @Expose()
  public readonly createdAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Type(() => Date)
  @Expose()
  public readonly updatedAt!: Date;

  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @Type(() => Boolean)
  @Expose()
  public readonly isDeleted!: boolean;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly price!: Decimal;

  @ApiProperty({ enum: InventoryItemSource, required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly source!: InventoryItemSource;

  @ApiProperty({ type: () => StoreProductPublicResponse, required: true, nullable: false })
  @Expose()
  @Type(() => StoreProductPublicResponse)
  public readonly storeProduct!: StoreProductPublicResponse;

  @ApiProperty({ type: () => StoreRaffleUserResponse, required: true, nullable: true })
  @Expose()
  @Type(() => StoreRaffleUserResponse)
  public readonly storeRaffle!: StoreRaffleUserResponse | null;

  @ApiProperty({ type: () => LootboxOpenHistoryUserResponse, required: true, nullable: true })
  @Expose()
  @Type(() => LootboxOpenHistoryUserResponse)
  public readonly lootboxOpenHistory!: LootboxOpenHistoryUserResponse | null;

  public static prismaSelect() {
    return {
      id: true,
      createdAt: true,
      updatedAt: true,
      isDeleted: true,
      price: true,
      source: true,

      storeProduct: { select: StoreProductPublicResponse.prismaSelect() },
      storeRaffle: { select: StoreRaffleUserResponse.prismaSelect() },
      lootboxOpenHistory: { select: LootboxOpenHistoryUserResponse.prismaSelect(crypto.randomUUID()) },
    } satisfies Prisma.Args<PrismaService['$']['inventoryItem'], 'findUnique'>['select'];
  }
}
