import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsOptional, IsUUID, ValidateNested } from 'class-validator';
import { UserPublicResponse } from 'src/users/dto/responses/user.public.response';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { CasinoProviderCommonResponse } from './casino-provider.common.response';

export class CasinoReferralPublicResponse {
  @ApiProperty({ type: 'string', required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly casinoUsername!: string | null;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Expose()
  @Type(() => String)
  public readonly providerId!: string;

  @ApiProperty({ type: () => CasinoProviderCommonResponse, required: true, nullable: false })
  @Expose()
  @Type(() => CasinoProviderCommonResponse)
  public readonly provider!: CasinoProviderCommonResponse;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: true })
  @IsOptional()
  @IsUUID('all')
  @Expose()
  @Type(() => String)
  public readonly userId!: string | null;

  @ApiProperty({ type: () => UserPublicResponse, required: true, nullable: true })
  @ValidateNested()
  @IsOptional()
  @Expose()
  @Type(() => UserPublicResponse)
  public readonly user!: UserPublicResponse | null;

  static prismaSelect() {
    return {
      casinoUsername: true,
      providerId: true,
      provider: { select: CasinoProviderCommonResponse.prismaSelect() },
      userId: true,
      user: { select: UserPublicResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['casinoReferral'], 'findUnique'>['select'];
  }
}
