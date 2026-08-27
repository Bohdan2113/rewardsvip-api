import { CasinoProviderStatus, Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { IsEnum, IsInt } from 'class-validator';
import { CasinoProviderPublicResponse } from './casino-provider.public.response';

export class CasinoProviderAdminResponse extends CasinoProviderPublicResponse {
  @ApiProperty({ enum: CasinoProviderStatus, required: true, nullable: false })
  @Expose()
  @IsEnum(CasinoProviderStatus)
  public readonly status!: CasinoProviderStatus;

  @ApiProperty({
    type: 'integer',
    required: true,
    nullable: false,
    description: 'Number of creators connected to this provider',
  })
  @Expose()
  @IsInt()
  public readonly creatorsCount!: number;

  @ApiProperty({
    type: 'integer',
    required: true,
    nullable: false,
    description: 'Number of users/subscribers connected to this provider',
  })
  @Expose()
  @IsInt()
  public readonly usersCount!: number;

  static prismaSelect() {
    return {
      ...CasinoProviderPublicResponse.prismaSelect(),

      status: true,
      _count: {
        select: {
          casinoConnections: true,
          subscriptionReferrals: true,
        },
      },
    } satisfies Prisma.CasinoProviderSelect;
  }
}
