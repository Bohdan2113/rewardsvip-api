import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma, WalletType } from '../../../../libs/common/src/prisma/.generated/client';
import { Decimal } from '../../../../libs/common/src/prisma/.generated/internal/prismaNamespace';
import { StoreUsersResponse } from '../../../stores/dto/store-manage/responses/find-store.user.response';

export class WalletUserResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly createdAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly updatedAt!: Date;

  @ApiProperty({ enum: WalletType, required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly type!: WalletType;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly balance!: Decimal;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly userId!: string;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly storeId!: string;

  @ApiProperty({ type: () => StoreUsersResponse, required: true, nullable: false })
  @Expose()
  @Type(() => StoreUsersResponse)
  public readonly store!: StoreUsersResponse;

  public static prismaSelect() {
    return {
      id: true,
      createdAt: true,
      updatedAt: true,
      type: true,
      balance: true,
      userId: true,
      storeId: true,
      store: { select: StoreUsersResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['wallet'], 'findUnique'>['select'];
  }
}
