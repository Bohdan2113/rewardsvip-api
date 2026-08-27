import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { IsEnum, IsNumber, IsString } from 'class-validator';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { WalletType } from '../../../../libs/common/src/prisma/.generated/enums';

export class StoreCommonResponse {
  @ApiProperty()
  @IsNumber()
  @Expose()
  public readonly id!: string;

  @ApiProperty({ type: 'string' })
  @IsString()
  @Expose()
  public readonly slug!: string;

  @ApiProperty({ enum: WalletType })
  @IsEnum(WalletType)
  @Expose()
  public readonly type!: WalletType;

  static prismaSelect() {
    return {
      id: true,
      type: true,
      slug: true,
    } satisfies Prisma.StoreSelect;
  }
}
