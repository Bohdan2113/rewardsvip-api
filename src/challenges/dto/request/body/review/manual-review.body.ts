import { ApiProperty } from '@nestjs/swagger';
import { ChallengeProgressIdBody } from './challenge-progress-id.body';
import { IsOptional, IsUrl } from 'class-validator';
import { Type } from 'class-transformer';
import { AtLeastOneDefined } from '@app/common/shared/decorators/validation/least-one-defined.decorator';

@AtLeastOneDefined<ManualReviewBody>({ fields: ['proofImageKey', 'proofLink'] })
export class ManualReviewBody extends ChallengeProgressIdBody {
  @ApiProperty({
    description: 'Proof link or proofImageKey',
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
