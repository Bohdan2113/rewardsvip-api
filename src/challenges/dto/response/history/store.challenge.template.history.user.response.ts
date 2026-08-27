import { ChallengeType, Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class StoreChallengeTemplateHistoryUserResponse {
  @ApiProperty({ example: ChallengeType.LEVEL, enum: ChallengeType })
  @Expose()
  public readonly type!: ChallengeType;

  static prismaSelect() {
    return {
      type: true,
    } satisfies Prisma.ChallengeTemplateSelect;
  }
}
