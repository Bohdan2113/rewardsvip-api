import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsDate, IsUUID } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src';
import { LeaderboardExcludeType, Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { CasinoProviderCommonResponse } from '../../../casinos/dto/responses/casino-provider.common.response';
import { LeaderboardPublicResponse } from './leaderboard.public.response';

export class LeaderboardExcludeCreatorResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @IsDate()
  @Expose()
  @Type(() => Date)
  public readonly createdAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @IsDate()
  @Expose()
  @Type(() => Date)
  public readonly updatedAt!: Date;

  @ApiProperty({ enum: LeaderboardExcludeType, required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly type!: LeaderboardExcludeType;

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly casinoUsername!: string;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Expose()
  @Type(() => String)
  public readonly providerId!: string;

  @ApiProperty({ type: () => CasinoProviderCommonResponse })
  @Expose()
  @Type(() => CasinoProviderCommonResponse)
  public readonly provider!: CasinoProviderCommonResponse;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: true })
  @IsUUID('all')
  @Expose()
  @Type(() => String)
  public readonly leaderboardId!: string | null;

  @ApiProperty({ type: () => LeaderboardPublicResponse, required: true, nullable: true })
  @Expose()
  @Type(() => LeaderboardPublicResponse)
  public readonly leaderboard!: LeaderboardPublicResponse | null;

  static prismaSelect() {
    return {
      id: true,
      createdAt: true,
      updatedAt: true,
      type: true,
      casinoUsername: true,
      providerId: true,
      provider: { select: CasinoProviderCommonResponse.prismaSelect() },
      leaderboardId: true,
      leaderboard: { select: LeaderboardPublicResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['leaderboardExclude'], 'findUnique'>['select'];
  }
}
