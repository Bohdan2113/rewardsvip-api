import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { CasinoProviderCommonResponse } from './casino-provider.common.response';
import { CasinoReferralPublicResponse } from './casino-referral.public.response';

export class CasinoGroupedWagerCreatorResponse {
  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly createdAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly updatedAt!: Date;

  @ApiProperty({ type: () => CasinoProviderCommonResponse, required: true, nullable: false })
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

  @ApiProperty({ type: () => CasinoReferralPublicResponse, required: false, nullable: false })
  @IsOptional()
  @Expose()
  @Type(() => CasinoReferralPublicResponse)
  public readonly referral?: CasinoReferralPublicResponse;
}
