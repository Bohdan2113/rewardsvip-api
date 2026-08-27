import { ApiProperty } from '@nestjs/swagger';
import { ChallengeProgressIdBody } from './challenge-progress-id.body';
import { IsOptional, IsUrl } from 'class-validator';
import { Type } from 'class-transformer';

export class BaseReviewBody extends ChallengeProgressIdBody {
  @ApiProperty({
    description: 'Proof link',
    example: 'https://stake.com',
  })
  @IsUrl()
  @IsOptional()
  @Type(() => String)
  proofLink?: string;

  @ApiProperty({ type: 'string', format: 'binary', required: true, nullable: false })
  @IsOptional()
  public proofImageKey?: Express.Multer.File;
}
