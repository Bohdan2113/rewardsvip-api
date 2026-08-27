import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { RaffleStatus } from '@app/common/prisma/.generated/enums';

export class RaffleMinimalResponse {
  @ApiProperty({ type: 'string', format: 'uuid' })
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ type: 'string' })
  @Expose()
  @Type(() => String)
  public readonly name!: string;

  @ApiProperty({ type: 'string' })
  @Expose()
  @Type(() => String)
  public readonly slug!: string;

  @ApiProperty({ enum: RaffleStatus })
  @Expose()
  @Type(() => String)
  public readonly status!: RaffleStatus;

  @ApiProperty({ type: 'string', format: 'date-time' })
  @Expose()
  @Type(() => Date)
  public readonly startAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time' })
  @Expose()
  @Type(() => Date)
  public readonly endAt!: Date;

  static prismaSelect() {
    return {
      id: true,
      name: true,
      slug: true,
      status: true,
      startAt: true,
      endAt: true,
    } satisfies Prisma.Args<PrismaService['$']['storeRaffle'], 'findUnique'>['select'];
  }
}
