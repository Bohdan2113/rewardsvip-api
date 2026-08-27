import { Prisma, WalletType } from '@app/common/prisma/.generated/client';
import { StoreStatus } from '@app/common/prisma/.generated/enums';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { UserShortResponse } from 'src/auth/dto/responses/user-short.common.response';

export class StoreUsersShortResponse {
  @ApiProperty({ example: 'global-store' })
  @Expose()
  public readonly slug!: string;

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

  @ApiProperty({
    description: 'The store owner short info',
    type: () => UserShortResponse,
  })
  @Type(() => UserShortResponse)
  @Expose()
  public readonly owner!: UserShortResponse | null;

  static prismaSelect() {
    return {
      status: true,
      slug: true,
      type: true,
      owner: {
        select: UserShortResponse.prismaSelect(),
      },
    } satisfies Prisma.StoreSelect;
  }
}
