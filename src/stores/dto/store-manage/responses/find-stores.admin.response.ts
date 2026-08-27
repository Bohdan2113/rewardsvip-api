import { Prisma, StoreStatus, WalletType } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';

export class StoreAdminResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: 'global-store' })
  @Expose()
  public readonly slug!: string;

  @ApiProperty({
    description: 'Optional human-readable description of the store',
    example: 'Primary global store for all products',
    required: false,
    nullable: true,
  })
  @Expose()
  public readonly description!: string | null;

  @ApiProperty({
    description: 'Type of the store',
    enum: WalletType,
    example: WalletType.GENERAL,
  })
  @Expose()
  public readonly type!: WalletType;

  @ApiProperty({
    description: 'Current status of the store',
    enum: StoreStatus,
    example: StoreStatus.ACTIVE,
  })
  @Expose()
  public readonly status!: StoreStatus;

  @ApiProperty({
    description: 'ID of the owner user, if any',
    example: null,
    required: false,
    nullable: true,
  })
  @Expose()
  public readonly ownerId!: string | null;

  @ApiProperty({ example: '2025-07-08T13:00:00.000Z' })
  @Expose()
  @Type(() => Date)
  public readonly createdAt!: Date;

  @ApiProperty({ example: '2025-07-08T13:00:00.000Z' })
  @Expose()
  @Type(() => Date)
  public readonly updatedAt!: Date;

  static prismaSelect() {
    return {
      id: true,
      slug: true,
      description: true,
      type: true,
      status: true,
      ownerId: true,
      createdAt: true,
      updatedAt: true,
    } satisfies Prisma.StoreSelect;
  }
}
