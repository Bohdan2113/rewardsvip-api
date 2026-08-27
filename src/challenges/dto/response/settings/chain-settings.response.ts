import { ChainChallengesRestartType, ChainExecutionQuota, RestartType } from '@app/common/prisma/.generated/enums';
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { Prisma } from '@app/common/prisma/.generated/client';

export class ChainSettingsResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: 'RESTART_IF_FAILED' })
  @Expose()
  public readonly chainType!: ChainChallengesRestartType;

  @ApiProperty({ example: 'CHALLENGE_PER_DAY' })
  @Expose()
  public readonly chainExecutionQuota!: ChainExecutionQuota;

  @ApiProperty({ example: 'EVERY_WEEK' })
  @Expose()
  public readonly restartType!: RestartType;

  static prismaSelect() {
    return {
      id: true,
      chainType: true,
      chainExecutionQuota: true,
      restartType: true,
    } satisfies Prisma.ChallengeSettingsSelect;
  }
}
