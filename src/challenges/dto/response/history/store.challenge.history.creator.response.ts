import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { StoreChallengeTemplateHistoryCreatorResponse } from './store.challenge.template.history.creator.response';

export class StoreChallengeHistoryCreatorResponse {
  @ApiProperty({ example: '36.00' })
  @Expose()
  public readonly cashBonus!: string | null;

  @ApiProperty()
  @Type(() => StoreChallengeTemplateHistoryCreatorResponse)
  @Expose()
  public readonly challengeTemplate!: StoreChallengeTemplateHistoryCreatorResponse;

  static prismaSelect() {
    return {
      cashBonus: true,
      challengeTemplate: { select: StoreChallengeTemplateHistoryCreatorResponse.prismaSelect() },
    } satisfies Prisma.StoreChallengeSelect;
  }
}
