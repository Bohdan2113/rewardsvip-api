import { Prisma, StoreChallengeStatus } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { ChallengeSettingsResponse } from '../settings/challenge-settings.response';

export class ChallengeSettingSystemResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: 'DRAFT', enum: StoreChallengeStatus })
  @Expose()
  public readonly status!: StoreChallengeStatus;

  @ApiProperty({ example: false, type: 'boolean' })
  @Type(() => ChallengeSettingsResponse)
  @Expose()
  public readonly settings!: ChallengeSettingsResponse | null;

  static PrismaSelect() {
    return {
      id: true,
      status: true,
      settings: { select: ChallengeSettingsResponse.prismaSelect() },
    } satisfies Prisma.StoreChallengeSelect;
  }
}
