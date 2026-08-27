import { ApiProperty, OmitType } from '@nestjs/swagger';
import { IsNumber, IsOptional } from 'class-validator';
import { CreateSettingsBody } from './create-settings.body';

export class CreateChallengeSettingsBody extends OmitType(CreateSettingsBody, [
  'chainType',
  'chainExecutionQuota',
  'maxClaimCount',
] as const) {
  @ApiProperty({
    description: 'Max Claim Reward',
    example: 'EVERY_WEEK',
    required: true,
  })
  @IsNumber()
  @IsOptional()
  public readonly maxClaimCount?: number;
}
