import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { WalletType } from '@app/common/prisma/.generated/enums';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';

export class StoreMinimalResponse {
  @ApiProperty({ type: 'string', format: 'uuid' })
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ type: 'string' })
  @Expose()
  @Type(() => String)
  public readonly slug!: string;

  @ApiProperty({ enum: WalletType })
  @Expose()
  @Type(() => String)
  public readonly type!: WalletType;

  static prismaSelect() {
    return {
      id: true,
      slug: true,
      type: true,
    } satisfies Prisma.Args<PrismaService['$']['store'], 'findUnique'>['select'];
  }
}
