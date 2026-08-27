import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDecimal, MaxLength } from 'class-validator';
import { Decimal } from '../../../../../../libs/common/src/prisma/.generated/internal/prismaNamespace';

export class UpdateTemplateGeneralRewardAdminBody {
  @ApiProperty({
    description: 'General token reward',
    example: '3000',
    type: 'string',
    required: true,
    nullable: false,
  })
  @MaxLength(15)
  @IsDecimal()
  @Type(() => Decimal)
  public readonly generalTokenReward!: Decimal;
}
