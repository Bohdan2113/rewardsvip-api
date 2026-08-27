import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class PlatformFilterResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: 'Stake' })
  @Expose()
  public readonly name!: string;

  @ApiProperty({ example: 'https://stake.com' })
  @Expose()
  public readonly platformUrl!: string;

  @ApiProperty({ example: null, required: true })
  @Expose()
  public readonly platformIco!: string | null;

  static prismaSelect() {
    return {
      id: true,
      name: true,
      platformUrl: true,
      platformIco: true,
    } satisfies Prisma.OfferPlatformSelect;
  }
}
