import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { ApiProperty, OmitType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDecimal, MaxLength } from 'class-validator';
import { CreateChallengeBody } from '../../create-challenge.body';

export class ChallengeWagerBody extends OmitType(CreateChallengeBody, [
  'target',
  'targetDuration',
  'targetAmount',
  'imgUrl',
] as const) {
  @ApiProperty({
    description: 'Amount Wager or other',
    example: '3000',
    type: 'string',
    format: 'decimal',
    required: true,
  })
  @MaxLength(15)
  @IsDecimal()
  @Type(() => Decimal)
  public readonly targetAmount!: Decimal;

  @ApiProperty({ type: 'string', format: 'binary', required: true, nullable: false })
  public imgUrl!: Express.Multer.File;
}
