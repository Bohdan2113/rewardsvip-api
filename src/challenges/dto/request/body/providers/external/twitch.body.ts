import { ApiProperty, OmitType } from '@nestjs/swagger';
import { IsNumber } from 'class-validator';
import { CreateChallengeBody } from '../../create-challenge.body';

export class ChallengeTwitchBody extends OmitType(CreateChallengeBody, ['targetDuration', 'targetAmount'] as const) {
  @ApiProperty({
    description: 'Target duration in seconds',
    example: 3600,
    required: true,
  })
  @IsNumber()
  public readonly targetDuration!: number;
}
