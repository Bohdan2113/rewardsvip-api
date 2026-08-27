import { ChallengeType, Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { ProviderUserResponse } from '../provider.user.response';

export class StoreChallengeTemplateHistoryCreatorResponse {
  @ApiProperty({ example: ChallengeType.LEVEL, enum: ChallengeType })
  @Expose()
  public readonly type!: ChallengeType;

  @ApiProperty()
  @Type(() => ProviderUserResponse)
  @Expose()
  public readonly provider!: ProviderUserResponse;

  static prismaSelect() {
    return {
      type: true,
      provider: { select: ProviderUserResponse.prismaSelect() },
    } satisfies Prisma.ChallengeTemplateSelect;
  }
}
