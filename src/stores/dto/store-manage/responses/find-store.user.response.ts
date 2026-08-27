import { Prisma, WalletType } from '@app/common/prisma/.generated/client';
import { StoreStatus } from '@app/common/prisma/.generated/enums';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { UserMinimalResponse } from '../../../../auth/dto/responses/user.minimal.response';

export class StoreUsersResponse {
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
    description: 'Current status of the store',
    enum: StoreStatus,
    example: StoreStatus.ACTIVE,
  })
  @Expose()
  public readonly status!: StoreStatus;

  @ApiProperty({
    description: 'Type of the store',
    enum: WalletType,
    example: WalletType.GENERAL,
  })
  @Expose()
  public readonly type!: WalletType;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: true })
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly ownerId!: string | null;

  @ApiProperty({ type: () => UserMinimalResponse, required: true, nullable: true })
  @IsOptional()
  @Expose()
  @Type(() => UserMinimalResponse)
  public readonly owner!: UserMinimalResponse | null;

  static prismaSelect() {
    return {
      status: true,
      slug: true,
      description: true,
      type: true,
      ownerId: true,
      owner: { select: UserMinimalResponse.prismaSelect() },
    } satisfies Prisma.StoreSelect;
  }
}
