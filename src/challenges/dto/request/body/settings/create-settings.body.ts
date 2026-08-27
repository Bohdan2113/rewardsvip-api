import { RestartType, ChainChallengesRestartType, ChainExecutionQuota } from '@app/common/prisma/.generated/enums';
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNumber } from 'class-validator';

export class CreateSettingsBody {
  @ApiProperty({
    description: 'Chain Type',
    example: ChainChallengesRestartType.RESTART_IF_FAILED,
    enum: ChainChallengesRestartType,
    required: true,
  })
  @IsEnum(ChainChallengesRestartType)
  public readonly chainType!: ChainChallengesRestartType;

  @ApiProperty({
    description: 'Chain Challenge execution quota',
    example: ChainExecutionQuota.CHALLENGE_PER_DAY,
    enum: ChainExecutionQuota,
    required: true,
  })
  @IsEnum(ChainExecutionQuota)
  public readonly chainExecutionQuota!: ChainExecutionQuota;

  @ApiProperty({
    description: 'Restart Type',
    example: RestartType.EVERY_WEEK,
    enum: RestartType,
    required: true,
  })
  @IsEnum(RestartType)
  public readonly restartType!: RestartType;

  @ApiProperty({
    description: 'Max Claim Reward',
    example: 10,
    required: true,
  })
  @IsNumber()
  public readonly maxClaimCount!: number;
}
