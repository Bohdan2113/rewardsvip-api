import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { StoreProductPublicResponse } from '../../../stores/dto/product/responses/find-products.user.response';
import { LootboxUserResponse } from './lootbox.user.response';

@Exclude()
export class LootboxItemPublicResponse {
  @ApiProperty({ type: 'string', format: 'date-time' })
  @Expose()
  @Type(() => Date)
  public readonly createdAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time' })
  @Expose()
  @Type(() => Date)
  public readonly updatedAt!: Date;

  @ApiProperty({ type: 'string', format: 'uuid' })
  @Expose()
  @Type(() => String)
  public readonly lootboxId!: string;

  @ApiProperty({ type: () => LootboxUserResponse })
  @Expose()
  @Type(() => LootboxUserResponse)
  public readonly lootbox!: LootboxUserResponse;

  @ApiProperty({ type: 'string', format: 'uuid' })
  @Expose()
  @Type(() => String)
  public readonly storeProductId!: string;

  @ApiProperty({ type: () => StoreProductPublicResponse })
  @Expose()
  @Type(() => StoreProductPublicResponse)
  public readonly storeProduct!: StoreProductPublicResponse;

  @ApiProperty({ type: 'integer' })
  @Expose()
  @Type(() => Number)
  public readonly lootboxVersion!: number;

  @ApiProperty({ type: 'number' })
  @Expose()
  @Type(() => String)
  public readonly odds!: Prisma.Decimal;

  @ApiProperty({ type: 'integer' })
  @Expose()
  @Type(() => Number)
  public readonly ticketsStart!: number;

  @ApiProperty({ type: 'integer' })
  @Expose()
  @Type(() => Number)
  public readonly ticketsEnd!: number;

  static prismaSelect(userId: string) {
    return {
      createdAt: true,
      updatedAt: true,
      lootboxId: true,
      lootbox: { select: LootboxUserResponse.prismaSelect(userId) },
      storeProductId: true,
      storeProduct: { select: StoreProductPublicResponse.prismaSelect() },
      odds: true,
      ticketsStart: true,
      ticketsEnd: true,
      lootboxVersion: true,
    } satisfies Prisma.Args<PrismaService['$']['lootboxItem'], 'findUnique'>['select'];
  }
}
