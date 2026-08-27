import { StoreChallengeStatus } from '@app/common/prisma/.generated/enums';
import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { CreateChallengeBody } from './create-challenge.body';

export class UpdateChallengeBody extends PartialType(CreateChallengeBody) {
  @ApiProperty({
    description: 'Template Id',
    example: 1,
    required: false,
  })
  @IsOptional()
  @IsUUID('all')
  @Type(() => String)
  public challengeTemplateId!: string;

  @ApiProperty({
    description: 'Challenge Status',
    example: StoreChallengeStatus.DRAFT,
    required: false,
    enum: StoreChallengeStatus,
  })
  @IsOptional()
  @IsEnum(StoreChallengeStatus)
  @Type(() => String)
  public status?: StoreChallengeStatus;
}
