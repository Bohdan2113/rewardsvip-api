import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { CasinoProviderCommonResponse } from './casino-provider.common.response';
import { CasinoReferralPublicResponse } from './casino-referral.public.response';

export class CasinoWagerCreatorResponse {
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

  @ApiProperty({ type: () => CasinoProviderCommonResponse })
  @Expose()
  @Type(() => CasinoProviderCommonResponse)
  public readonly provider!: CasinoProviderCommonResponse;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly wagered!: Decimal;

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly casinoUsername!: string;

  @ApiProperty({ type: () => CasinoReferralPublicResponse, required: true, nullable: true })
  @Expose()
  @Type(() => CasinoReferralPublicResponse)
  public readonly referral!: CasinoReferralPublicResponse | null;

  public static prismaSelect() {
    return {
      id: true,
      createdAt: true,
      updatedAt: true,
      wagered: true,
      casinoUsername: true,
      providerId: true,
      provider: { select: CasinoProviderCommonResponse.prismaSelect() },
      referral: { select: CasinoReferralPublicResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['casinoWager'], 'findUnique'>['select'];
  }
}
