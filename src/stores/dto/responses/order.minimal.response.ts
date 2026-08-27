import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { OrderStatus } from '@app/common/prisma/.generated/enums';

export class OrderMinimalResponse {
  @ApiProperty({ type: 'string', format: 'uuid' })
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ enum: OrderStatus })
  @Expose()
  @Type(() => String)
  public readonly status!: OrderStatus;

  @ApiProperty({ type: 'integer' })
  @Expose()
  @Type(() => Number)
  public readonly quantity!: number;

  @ApiProperty({ type: 'string', format: 'uuid' })
  @Expose()
  @Type(() => String)
  public readonly productId!: string;

  static prismaSelect() {
    return {
      id: true,
      status: true,
      quantity: true,
      productId: true,
    } satisfies Prisma.Args<PrismaService['$']['productOrder'], 'findUnique'>['select'];
  }
}
