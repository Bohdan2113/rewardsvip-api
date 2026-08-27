import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { StoreChallengeTemplateHistoryUserResponse } from './store.challenge.template.history.user.response';

export class StoreChallengeHistoryUserResponse {
  @ApiProperty()
  @Type(() => StoreChallengeTemplateHistoryUserResponse)
  @Expose()
  public readonly challengeTemplate!: StoreChallengeTemplateHistoryUserResponse;

  static prismaSelect() {
    return {
      challengeTemplate: { select: StoreChallengeTemplateHistoryUserResponse.prismaSelect() },
    } satisfies Prisma.StoreChallengeSelect;
  }
}
