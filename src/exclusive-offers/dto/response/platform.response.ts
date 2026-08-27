import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class PlatformResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: 1 })
  @Expose()
  public readonly creatorId!: string | null;

  @ApiProperty({ example: 'Stake' })
  @Expose()
  public readonly name!: string;

  @ApiProperty({ example: 'https://stake.com' })
  @Expose()
  public readonly platformUrl!: string;

  @ApiProperty({ example: null, required: true })
  @Expose()
  public readonly platformIco!: string | null;

  @ApiProperty({ example: '2025-07-07T10:11:05.001Z' })
  @Expose()
  public readonly createdAt!: Date;

  @ApiProperty({ example: '2025-07-07T10:11:05.001Z' })
  @Expose()
  public readonly updatedAt!: Date;

  static prismaSelect() {
    return {
      id: true,
      name: true,
      platformUrl: true,
      platformIco: true,
      createdAt: true,
      updatedAt: true,
      creatorId: true,
    } satisfies Prisma.Args<PrismaService['$']['offerPlatform'], 'findUnique'>['select'];
  }
}
