import { ApiProperty, OmitType } from '@nestjs/swagger';
import { IsString } from 'class-validator';
import { CreateChallengeBody } from '../../create-challenge.body';

export class ChallengeDiscordBody extends OmitType(CreateChallengeBody, [
  'target',
  'targetAmount',
  'targetDuration',
] as const) {
  @ApiProperty({
    description: 'Target subscribe',
    example: '193840883441991680',
    required: true,
  })
  @IsString()
  public readonly target!: string;
}
