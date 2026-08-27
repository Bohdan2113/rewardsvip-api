import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { PrismaService } from '../../../../libs/common/src/prisma/prisma.service';
import { CasinoProviderCommonResponse } from 'src/casinos/dto/responses/casino-provider.common.response';

export class LeaderboardProviderUserResponse {
  @ApiProperty({ type: () => CasinoProviderCommonResponse })
  @Expose()
  @Type(() => CasinoProviderCommonResponse)
  public readonly provider!: CasinoProviderCommonResponse;

  static prismaSelect() {
    return {
      provider: { select: CasinoProviderCommonResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['leaderboard'], 'findUnique'>['select'];
  }
}
