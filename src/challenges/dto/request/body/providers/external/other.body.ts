import { ApiProperty, OmitType } from '@nestjs/swagger';
import { IsString } from 'class-validator';
import { CreateChallengeBody } from '../../create-challenge.body';

export class ChallengeOtherBody extends OmitType(CreateChallengeBody, ['title', 'description'] as const) {
  @ApiProperty({
    description: 'targetDuration or targetAmount or target (or ALL)',
    example: 'Do something',
    required: true,
  })
  @IsString()
  public readonly title!: string;

  @ApiProperty({
    description: 'Do something description',
    example: 3600,
    required: true,
  })
  @IsString()
  public readonly description!: string;
}
