import { ChainChallengesRestartType } from '@app/common/prisma/.generated/enums';
import { ApiProperty, OmitType } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { CreateSettingsBody } from './create-settings.body';

export class CreateSettingsChainBody extends OmitType(CreateSettingsBody, ['chainType', 'maxClaimCount']) {
  @ApiProperty({
    description: 'Chain Type',
    example: ChainChallengesRestartType.RESTART_IF_FAILED,
    enum: ChainChallengesRestartType,
    required: false,
  } as const)
  @IsEnum(ChainChallengesRestartType)
  @IsOptional()
  public readonly chainType?: ChainChallengesRestartType;
}
