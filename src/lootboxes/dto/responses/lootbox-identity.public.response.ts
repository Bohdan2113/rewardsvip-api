import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { LootboxItemPublicResponse } from './lootbox-item.public.response';
import { LootboxUserResponse } from './lootbox.user.response';

@Exclude()
export class LootboxIdentityPublicResponse {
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

  @ApiProperty({ type: 'integer' })
  @Expose()
  @Type(() => Number)
  public readonly lootboxVersion!: number;

  @ApiProperty({ type: 'number' })
  @Expose()
  @Type(() => String)
  public readonly lootboxPrice!: Prisma.Decimal;

  @ApiProperty({ type: () => LootboxItemPublicResponse, isArray: true })
  @Expose()
  @Type(() => LootboxItemPublicResponse)
  public readonly items!: LootboxItemPublicResponse[];

  static prismaSelect(userId: string) {
    return {
      createdAt: true,
      updatedAt: true,
      lootboxId: true,
      lootbox: { select: LootboxUserResponse.prismaSelect(userId) },
      lootboxVersion: true,
      lootboxPrice: true,
      items: { select: LootboxItemPublicResponse.prismaSelect(userId) },
    } satisfies Prisma.Args<PrismaService['$']['lootboxIdentity'], 'findUnique'>['select'];
  }
}
