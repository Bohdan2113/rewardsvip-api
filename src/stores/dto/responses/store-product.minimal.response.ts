import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { StoreRarity } from '@app/common/prisma/.generated/enums';
import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';

export class StoreProductMinimalResponse {
  @ApiProperty({ type: 'string', format: 'uuid' })
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ type: 'string' })
  @Expose()
  @Type(() => String)
  public readonly slug!: string;

  @ApiProperty({ type: 'string' })
  @Expose()
  @Type(() => String)
  public readonly productName!: string;

  @ApiProperty({ type: 'string', required: false })
  @Expose()
  @Type(() => String)
  public readonly productImage!: string | null;

  @ApiProperty({ type: 'string', format: 'decimal' })
  @Expose()
  @Type(() => String)
  public readonly price!: Decimal;

  @ApiProperty({ enum: StoreRarity, required: false })
  @Expose()
  @Type(() => String)
  public readonly rarity!: StoreRarity | null;

  static prismaSelect() {
    return {
      id: true,
      slug: true,
      productName: true,
      productImage: true,
      price: true,
      rarity: true,
    } satisfies Prisma.Args<PrismaService['$']['storeProduct'], 'findUnique'>['select'];
  }
}
