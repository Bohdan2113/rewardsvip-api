import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { IsBoolean } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { UserShortResponse } from '../../../auth/dto/responses/user-short.common.response';
import { StoreProductPublicResponse } from '../../../stores/dto/product/responses/find-products.user.response';
import { LootboxIdentityPublicResponse } from './lootbox-identity.public.response';
import { LootboxItemPublicResponse } from './lootbox-item.public.response';

@Exclude()
export class LootboxOpenHistoryUserResponse {
  @ApiProperty({ type: 'string', format: 'uuid' })
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty()
  @IsBoolean()
  @Expose()
  public readonly isSold!: boolean;

  @ApiProperty({ type: 'string', format: 'date-time' })
  @Expose()
  @Type(() => Date)
  public readonly createdAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time' })
  @Expose()
  @Type(() => Date)
  public readonly updatedAt!: Date;

  @ApiProperty({ type: 'string', format: 'decimal' })
  @Expose()
  @Type(() => String)
  public readonly productPrice!: Prisma.Decimal;

  @ApiProperty({ type: 'integer' })
  @Expose()
  @Type(() => Number)
  public readonly ticketResult!: number;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly userId!: string;

  @ApiProperty({ type: () => UserShortResponse, required: true, nullable: false })
  @Expose()
  @Type(() => UserShortResponse)
  public readonly user!: UserShortResponse;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly inventoryItemId!: string;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly storeProductId!: string;

  @ApiProperty({ type: () => StoreProductPublicResponse, required: true, nullable: false })
  @Expose()
  @Type(() => StoreProductPublicResponse)
  public readonly storeProduct!: StoreProductPublicResponse;

  @ApiProperty({ type: () => LootboxItemPublicResponse })
  @Expose()
  @Type(() => LootboxItemPublicResponse)
  public readonly lootboxItem!: LootboxItemPublicResponse;

  @ApiProperty({ type: () => LootboxIdentityPublicResponse })
  @Expose()
  @Type(() => LootboxIdentityPublicResponse)
  public readonly lootboxIdentity!: LootboxIdentityPublicResponse;

  static prismaSelect(userId: string) {
    return {
      id: true,
      isSold: true,
      createdAt: true,
      updatedAt: true,
      productPrice: true,
      ticketResult: true,
      userId: true,
      user: { select: UserShortResponse.prismaSelect() },
      inventoryItemId: true,
      storeProductId: true,
      storeProduct: { select: StoreProductPublicResponse.prismaSelect() },
      lootboxItem: { select: LootboxItemPublicResponse.prismaSelect(userId) },
      lootboxIdentity: { select: LootboxIdentityPublicResponse.prismaSelect(userId) },
    } satisfies Prisma.Args<PrismaService['$']['lootboxOpenHistory'], 'findUnique'>['select'];
  }
}
